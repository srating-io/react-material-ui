'use client';

import { TextInput } from './TextInput.tsx';
import { BaseInputProps, SelectOption } from './hooks/useInputLogic.ts';
import { Menu, MenuOption } from '../menu/Menu.tsx';
import KeyboardArrowDownIcon from '@esmalley/react-material-icons/KeyboardArrowDown';
import { useId, useRef, useState } from 'react';

export type AutocompleteOption = SelectOption & Pick<MenuOption, 'secondaryLabel' | 'icon' | 'group' | 'disabled'>;

type AutocompleteValue = string | number | null;

export interface AutocompleteProps extends Omit<
  BaseInputProps<AutocompleteValue, HTMLInputElement>,
  'onChange' | 'onClick' | 'validator' | 'transformOnBlur'
> {
  options: AutocompleteOption[];
  // option is null when the value was cleared or typed in as free text
  onChange?: (value: AutocompleteValue, option: AutocompleteOption | null) => void;
  // Called with the text as it is typed. Passing it turns local filtering off, options are the results
  onSearch?: (text: string) => void;
  loading?: boolean;
  // Accept text that matches no option
  freeText?: boolean;
  noOptionsText?: string;
  loadingText?: string;
  name?: string;
}

/**
 * A text input that filters a menu. The text is only a search until an option is picked, so leaving
 * the field puts back the label of whatever is picked.
 */
export const Autocomplete: React.FC<AutocompleteProps> = ({
  options,
  value: valueProp,
  defaultValue = null,
  onChange,
  onSearch,
  loading = false,
  freeText = false,
  noOptionsText = 'No results',
  loadingText = 'Loading...',
  onFocus,
  onBlur,
  ...inputProps
}) => {
  const menuId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [internalValue, setInternalValue] = useState<AutocompleteValue>(defaultValue);
  // null when nothing is being typed, and the input shows the picked label instead
  const [text, setText] = useState<string | null>(null);
  // remote results move on, so the picked option has to be kept to still know its label
  const [picked, setPicked] = useState<AutocompleteOption | null>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeOptionId, setActiveOptionId] = useState<string | undefined>(undefined);

  const value = valueProp !== undefined ? valueProp : internalValue;

  const getLabel = (): string => {
    const option = options.find((o) => o.value === value) || (picked?.value === value ? picked : null);
    if (option) {
      return option.label;
    }
    return freeText && value !== null ? String(value) : '';
  };

  const display = text ?? getLabel();

  const commit = (next: AutocompleteValue, option: AutocompleteOption | null) => {
    setPicked(option);
    if (next === value) {
      return;
    }
    if (valueProp === undefined) {
      setInternalValue(next);
    }
    if (onChange) {
      onChange(next, option);
    }
  };

  const open = () => {
    if (inputProps.disabled) {
      return;
    }
    setAnchor(inputRef.current);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setActiveOptionId(undefined);
  };

  const handlePick = (option: AutocompleteOption) => {
    commit(option.value, option);
    setText(null);
    close();
    inputRef.current?.focus();
  };

  // the end of typing: free text becomes the value, anything else falls back to what was picked
  const settle = () => {
    if (freeText && text) {
      const match = options.find((o) => o.label.toLowerCase() === text.trim().toLowerCase());
      commit(match ? match.value : text, match || null);
    }
    setText(null);
    close();
  };

  const handleTextChange = (raw: string | number) => {
    const next = String(raw);
    // TextInput repeats its value on blur, and reopening on that would undo the blur
    if (next === display) {
      return;
    }

    setText(next);
    if (!next) {
      commit(null, null);
    }
    if (onSearch) {
      onSearch(next);
    }
    // the clear button changes the text as well, without the input having focus
    if (document.activeElement === inputRef.current) {
      open();
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // pressing a row blurs the input before the click lands, and settling would refilter the rows
    if (document.getElementById(menuId)?.contains(e.relatedTarget)) {
      return;
    }
    settle();
    if (onBlur) {
      onBlur(e);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      open();
    } else if (e.key === 'Enter' && freeText && text && !activeOptionId) {
      settle();
    }
  };

  const search = (text || '').trim().toLowerCase();
  const matches = onSearch || !search ? options : options.filter((option) => option.label.toLowerCase().includes(search));

  let rows: MenuOption[] = matches.map((option) => ({
    ...option,
    selectable: true,
    selected: option.value === value,
    onSelect: () => handlePick(option),
  }));

  const message = { value: null, selectable: false, disabled: true };
  if (loading) {
    rows = [{ ...message, label: loadingText }];
  } else if (!rows.length && !freeText) {
    rows = [{ ...message, label: noOptionsText }];
  }

  const isMenuOpen = isOpen && rows.length > 0;
  const accessibleName = inputProps.label || inputProps.placeholder;

  return (
    <>
      <TextInput
        rightIcon = {<KeyboardArrowDownIcon style = {{ fontSize: 20 }} />}
        {...inputProps}
        ref = {inputRef}
        value = {display}
        onChange = {handleTextChange}
        onFocus = {onFocus}
        onBlur = {handleBlur}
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
      />
    </>
  );
};
