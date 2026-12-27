'use client';

import { Style } from '@esmalley/ts-utils';
import { useEffect, useRef } from 'react';
import { Tab } from './Tab.tsx';
import { useTheme } from '../contexts/themeContext.tsx';

export type TabOption<T extends string | number = string | number> = {
  label: string;
  value: T;
  disabled?: boolean;
  /** a count after the label, 0 hides it */
  badge?: number;
};

/**
 * A row of tabs that scrolls sideways when it runs out of room.
 */
export const Tabs = <T extends string | number>(
  {
    options,
    value,
    onChange,
    panelId,
    ariaLabel,
    style = {},
    tabStyle = {},
    buttonStyle = {},
  }:
  {
    options: TabOption<T>[];
    value: T | null | undefined;
    // stays out of inferring T, or a state setter would widen it
    onChange: (value: NoInfer<T>) => void;
    /** id of the element the tabs switch, so a screen reader can jump to it */
    panelId?: string;
    ariaLabel?: string;
    style?: React.CSSProperties;
    /** merged into each tab, set the backgroundColor here when the tabs sit on a colored bar */
    tabStyle?: React.CSSProperties;
    buttonStyle?: React.CSSProperties;
  },
) => {
  const theme = useTheme();
  const listRef = useRef<HTMLDivElement | null>(null);
  const hasScrolled = useRef(false);

  // Tab stops once in the row, on the selected tab, and the arrow keys take it from there
  const enabled = options.filter((option) => !option.disabled);
  const tabStop = (enabled.find((option) => option.value === value) || enabled[0])?.value;

  useEffect(() => {
    const list = listRef.current;
    const tab = list?.querySelector('[aria-selected="true"]')?.parentElement;
    if (!list || !tab) {
      return;
    }

    // moves this row only, where scrollIntoView would also scroll the page
    const left = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    list.scrollTo?.({ left, behavior: hasScrolled.current ? 'smooth' : 'auto' });
    hasScrolled.current = true;
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tabs = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])') || []);
    const index = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) {
      return;
    }

    let next: number;
    if (e.key === 'ArrowRight') {
      next = (index + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      next = (index - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      next = 0;
    } else if (e.key === 'End') {
      next = tabs.length - 1;
    } else {
      return;
    }

    // focus only: picking a tab often loads something, so that waits for Enter or Space
    e.preventDefault();
    tabs[next].focus();
  };

  const listStyle = {
    position: 'relative',
    display: 'flex',
    overflowX: 'auto',
    overflowY: 'hidden',
    scrollbarWidth: 'none',
    // a shadow, because a border would scroll the indicator off of it
    boxShadow: `inset 0 -1px 0 ${theme.color.outlineVariant}`,
    '&::-webkit-scrollbar': { display: 'none' },
    ...style,
  };

  return (
    <div ref = {listRef} role = 'tablist' aria-label = {ariaLabel} className = {Style.getStyleClassName(listStyle)} onKeyDown = {handleKeyDown}>
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <Tab
            key = {option.value}
            title = {option.label}
            value = {option.value}
            selected = {isSelected}
            disabled = {option.disabled}
            badge = {option.badge}
            role = 'tab'
            tabIndex = {option.value === tabStop ? 0 : -1}
            ariaControls = {isSelected ? panelId : undefined}
            containerStyle = {{ flexShrink: 0, ...tabStyle }}
            buttonStyle = {buttonStyle}
            onClick = {() => {
              if (!isSelected) {
                onChange(option.value);
              }
            }}
          />
        );
      })}
    </div>
  );
};
