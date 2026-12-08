import { classnames } from '@/utils/classnames';
import React from 'react';
import './index.scss';

export interface ButtonProps {
  disabled?: boolean;
  title?: string;
  ariaLabel?: string;
  ariaPressed?: boolean;
  noBorder?: boolean;
  onClick?: React.DOMAttributes<HTMLButtonElement>['onClick'];
}
export const Button: React.FC<ButtonProps> = (props) => {
  return (
    <button
      onClick={props.onClick}
      className={classnames(
        'easy-email-editor-button',
        props.noBorder && 'easy-email-editor-noBorder'
      )}
      title={props.title}
      aria-label={props.ariaLabel}
      aria-pressed={props.ariaPressed}
      disabled={props.disabled}
      type='button'
    >
      {props.children}
    </button>
  );
};
