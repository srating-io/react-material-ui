'use client';

import { useTheme } from '../contexts/themeContext.tsx';
import { Style } from '@esmalley/ts-utils';
import { RefObject, useId, useImperativeHandle, useRef, useState } from 'react';
import SearchIcon from '@esmalley/react-material-icons/Search';
import { TextInput } from '../input/TextInput.tsx';
import { Menu, MenuOption } from '../menu/Menu.tsx';

/**
 * A search bar with its results in a panel below. The caller finds the results, and what happens on
 * a pick is each option's own onSelect.
 */
export const Search = (
  {
    value: valueProp,
    onChange,
    options,
    onSubmit,
    loading = false,
    placeholder = 'Search',
    ariaLabel,
    noOptionsText = 'No results',
    loadingText = 'Loading...',
    autoFocus = false,
    disabled = false,
    style = {},
    menuStyle = {},
    ref,
  }:
  {
    value?: string;
    /** called with the text as it is typed, and with '' when it is cleared or a result is picked */
    onChange?: (text: string) => void;
    /** results for the current text, give them a group to put them under a heading */
    options: MenuOption[];
    /** Enter with no result highlighted */
    onSubmit?: (text: string) => void;
    loading?: boolean;
    placeholder?: string;
    ariaLabel?: string;
    noOptionsText?: string;
    loadingText?: string;
    autoFocus?: boolean;
    disabled?: boolean;
    /** merged into the bar */
    style?: React.CSSProperties;
    /** merged into the results panel */
    menuStyle?: React.CSSProperties;
    ref?: RefObject<HTMLInputElement | null>;
  },
) => {
  const theme = useTheme();
  const { color } = theme;
  const menuId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  const [internalValue, setInternalValue] = useState('');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeOptionId, setActiveOptionId] = useState<string | undefined>(undefined);

  const value = valueProp ?? internalValue;

  const open = () => {
    setAnchor(inputRef.current);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setActiveOptionId(undefined);
  };

  const handleChange = (raw: string | number) => {
    const next = String(raw);
    // TextInput repeats its value on blur, and reopening on that would undo the blur
    if (next === value) {
      return;
    }

    setInternalValue(next);
    if (onChange) {
      onChange(next);
    }
    if (next) {
      open();
    } else {
      close();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      // an open menu keeps taking Enter, wherever focus went
      close();
    } else if (!isOpen && value && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      open();
    } else if (e.key === 'Enter' && !activeOptionId && value && onSubmit) {
      close();
      onSubmit(value);
    }
  };

  let rows: MenuOption[] = options.map((option) => ({
    ...option,
    onSelect: (picked) => {
      handleChange('');
      close();
      if (option.onSelect) {
        option.onSelect(picked);
      }
    },
  }));

  if (!rows.length) {
    rows = [{ value: null, selectable: false, disabled: true, label: loading ? loadingText : noOptionsText }];
  }

  const isMenuOpen = isOpen && Boolean(value);
  const accessibleName = ariaLabel || placeholder;

  const barStyle = {
    height: 56,
    paddingLeft: 52,
    border: 'none',
    borderBottom: 'none',
    borderRadius: Style.getShape().full,
    boxShadow: 'none',
    backgroundColor: color.surfaceContainerHigh,
    '&:focus-visible': {
      outline: `3px solid ${color.secondary}`,
      outlineOffset: '-3px',
    },
    ...style,
  };

  return (
    <>
      <TextInput
        ref = {inputRef}
        variant = 'filled'
        placeholder = {placeholder}
        placeholderStyle = {{ margin: '0px 0px 0px 52px', color: 'inherit' }}
        transformPlaceholder = {false}
        showError = {false}
        clear
        icon = {<SearchIcon style = {{ fontSize: 24, marginLeft: 8 }} />}
        style = {barStyle}
        value = {value}
        disabled = {disabled}
        autoFocus = {autoFocus}
        onChange = {handleChange}
        onClick = {open}
        onKeyDown = {handleKeyDown}
        autoComplete = 'off'
        role = 'combobox'
        aria-label = {accessibleName}
        aria-autocomplete = 'list'
        aria-haspopup = 'listbox'
        aria-expanded = {isMenuOpen}
        aria-controls = {isMenuOpen ? menuId : undefined}
        aria-activedescendant = {isMenuOpen ? activeOptionId : undefined}
      />
      <Menu
        open = {isMenuOpen}
        id = {menuId}
        role = 'listbox'
        ariaLabel = {accessibleName}
        options = {rows}
        anchor = {anchor}
        anchorOrigin = {{ vertical: 'bottom', horizontal: 'left' }}
        elevateAnchor
        useAnchorWidth
        onClose = {close}
        onActiveChange = {setActiveOptionId}
        style = {{ marginTop: 4, borderRadius: Style.getShape().medium, backgroundColor: color.surfaceContainerHigh, ...menuStyle }}
      />
    </>
  );
};
