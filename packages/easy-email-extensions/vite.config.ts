import { defineConfig } from 'vite';
import path from 'path';
import visualizer from 'rollup-plugin-visualizer';

// CSP: overlayscrollbars evaluates scroll amounts like "100px + 10" with `eval`, which is blocked
// without 'unsafe-eval'. Swap it at build time for a parser that only handles numbers,
// + - * / and parentheses. Anything else gives NaN, where eval threw; overlayscrollbars then scrolls to 0.
// The replacement is emitted on one line so the source map lines after it stay correct.
const OVERLAY_SCROLLBARS_EVAL = 'var evalFunc = eval;';
const OVERLAY_SCROLLBARS_NO_EVAL = `var evalFunc = function(expression) {
  expression = String(expression);
  if (/[^0-9eE.+\\-*\\/()\\s]/.test(expression) || /\\+\\+|--/.test(expression)) {
    return NaN;
  }
  var tokens = expression.match(/(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?|[-+*\\/()]/g) || [];
  if (tokens.join("") !== expression.replace(/\\s+/g, "")) {
    return NaN;
  }
  var position = 0;
  var parseFactor = function() {
    var token = tokens[position++];
    if (token === "-")
      return -parseFactor();
    if (token === "+")
      return parseFactor();
    if (token === "(") {
      var inner = parseExpression();
      return tokens[position++] === ")" ? inner : NaN;
    }
    return parseFloat(token);
  };
  var parseTerm = function() {
    var value = parseFactor();
    while (tokens[position] === "*" || tokens[position] === "/") {
      value = tokens[position++] === "*" ? value * parseFactor() : value / parseFactor();
    }
    return value;
  };
  var parseExpression = function() {
    var value = parseTerm();
    while (tokens[position] === "+" || tokens[position] === "-") {
      value = tokens[position++] === "+" ? value + parseTerm() : value - parseTerm();
    }
    return value;
  };
  var result = parseExpression();
  return position === tokens.length ? result : NaN;
};`;

const overlayScrollbarsNoEval = () => {
  let replaced = false;
  return {
    name: 'overlayscrollbars-no-eval',
    enforce: 'pre' as const,
    transform(code: string, id: string) {
      if (!/[\\/]overlayscrollbars[\\/]js[\\/]OverlayScrollbars\.js$/.test(id)) return null;
      if (!code.includes(OVERLAY_SCROLLBARS_EVAL)) {
        throw new Error('overlayscrollbars-no-eval: `var evalFunc = eval;` not found');
      }
      replaced = true;
      return { code: code.replace(OVERLAY_SCROLLBARS_EVAL, OVERLAY_SCROLLBARS_NO_EVAL.replace(/\n\s*/g, ' ')), map: null };
    },
    buildEnd(error?: Error) {
      if (!error && !replaced) {
        throw new Error('overlayscrollbars-no-eval: overlayscrollbars was not bundled, nothing replaced');
      }
    },
  };
};

export default defineConfig({
  plugins: [
    overlayScrollbarsNoEval(),
    process.env.ANALYZE === 'true' &&
      visualizer({
        open: true,
        gzipSize: true,
        brotliSize: true,
      }),
  ].filter(Boolean) as any,
  resolve: {
    alias: {
      '@extensions': path.resolve('./src'),
      'easy-email-core': path.resolve('../easy-email-core/lib'),
      'easy-email-editor': path.resolve('../easy-email-editor/lib'),
    },
  },
  define: {},
  build: {
    emptyOutDir: false,
    minify: true,
    manifest: false,
    sourcemap: true,
    target: 'es2015',
    lib: {
      entry: path.resolve(__dirname, 'src/index.tsx'),
      name: 'easy-email-extension',
      formats: ['es'],
      fileName: () => 'index.js',
    },
    rollupOptions: {
      plugins: [],
      external: [
        'react',
        'react-dom',
        'react-dom/server',
        'mjml-browser',
        'react-final-form',
        'easy-email-core',
        'easy-email-editor',
      ],
      output: {},
    },
    outDir: 'lib',
  },
  optimizeDeps: {},
  css: {
    modules: {
      localsConvention: 'dashes',
    },
    preprocessorOptions: {
      scss: {},
      less: {
        javascriptEnabled: true,
      },
    },
  },
});
