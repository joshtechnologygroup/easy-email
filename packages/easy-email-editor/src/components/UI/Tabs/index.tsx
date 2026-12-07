import { classnames } from '@/utils/classnames';
import React, { useEffect, useState } from 'react';
import { useCallback } from 'react';
import { Button } from '../Button';
import { Stack } from '../Stack';
import './index.scss';

export interface TabsProps {
  tabBarExtraContent?: React.ReactNode;
  tabBarMiddleContent?: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  onChange?: (id: string) => void;
  onBeforeChange?: (current: string, next: string) => boolean;
  defaultActiveTab?: string;
  activeTab?: string;
  // Accessible name of the group of tab buttons
  ariaLabel?: string;
}
export interface TabPaneProps {
  tab: React.ReactNode;
  // Accessible name and tooltip of the tab button, for tabs that show only an icon
  label?: string;
  key: string;
  style?: React.CSSProperties;
  className?: string;
}

const Tabs: React.FC<TabsProps> = (props) => {
  const [activeTab, setActiveTab] = useState<string>(
    props.defaultActiveTab || ''
  );

  const onClick = useCallback((nextTab: string) => {
    if (!props.onBeforeChange) {
      setActiveTab(nextTab);
      props.onChange?.(nextTab);
    }
    if (props.onBeforeChange) {
      const next = props.onBeforeChange(activeTab, nextTab);
      if (next) {
        setActiveTab(nextTab);
        props.onChange?.(nextTab);
      }
    }

  }, [activeTab, props]);

  useEffect(() => {
    if (props.activeTab) {
      setActiveTab(props.activeTab);
    }
  }, [props.activeTab]);

  return (
    <div style={props.style} className={props.className}>
      <div className='easy-email-editor-tabWrapper'>
        <Stack distribution='equalSpacing' alignment='center'>
          <div role='group' aria-label={props.ariaLabel}>
            <Stack alignment='center'>
              {React.Children.map(
                props.children as any,
                (item: { props: TabPaneProps; key: string; }, index) => {
                  const isActive =
                    (!activeTab && index === 0) || activeTab === item.key;
                  return (
                    <div
                      key={item.key}
                      onClick={() => onClick(item.key)}
                      className={classnames(
                        'easy-email-editor-tabItem',
                        isActive && 'easy-email-editor-tabActiveItem'
                      )}
                    >
                      <Button
                        noBorder
                        title={item.props.label}
                        ariaLabel={item.props.label}
                        ariaPressed={isActive}
                      >
                        {item.props.label ? (
                          <div aria-hidden='true'>{item.props.tab}</div>
                        ) : (
                          item.props.tab
                        )}
                      </Button>
                    </div>
                  );
                }
              )}
            </Stack>
          </div>
          {props.tabBarMiddleContent}
          {props.tabBarExtraContent}
        </Stack>
      </div>
      {React.Children.map(
        props.children as any,
        (item: { props: { tab: TabPaneProps; }; key: string; }, index) => {
          const visible = (!activeTab && index === 0) || item.key === activeTab;
          return (
            <div
              style={{
                display: visible ? undefined : 'none',
                height: 'calc(100% - 50px)',
              }}
            >
              {item}
            </div>
          );
        }
      )}
    </div>
  );
};

const TabPane: React.FC<TabPaneProps> = (props) => {
  return <>{props.children}</>;
};

export { Tabs, TabPane };
