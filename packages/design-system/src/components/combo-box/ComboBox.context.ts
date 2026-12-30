import {
  createContext,
  type FocusEventHandler,
  type KeyboardEventHandler,
  type MouseEvent,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { SelectOptionType } from '../select/Select.types';
import { getHighlightedIndex, getNextEnabledIndex } from './ComboBox.logic';
import type { ComboBoxContextValue, ComboBoxRootProps } from './ComboBox.types';

export const ComboBoxContext = createContext<ComboBoxContextValue | undefined>(undefined);

export function useCreateComboBoxContextValue({
  options = [],
  value,
  defaultValue,
  clearable,
  disallowCustomValue,
  disabled,
  open,
  defaultOpen,
  onOpenChange,
  onChange,
  onClear,
}: ComboBoxRootProps): ComboBoxContextValue {
  const [internalValue, setInternalValue] = useState(defaultValue ?? '');
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const [search, setSearch] = useState('');
  const contentId = useId();

  const [internalOpen, setInternalOpen] = useState(defaultOpen ?? false);
  const isOpenControlled = open !== undefined;
  const isOpen = isOpenControlled ? open : internalOpen;

  const inputRef = useRef<HTMLInputElement>(null);

  const selectedOption = useMemo(
    () => options.find((option) => option.value === currentValue),
    [currentValue, options],
  );

  const filteredOptions = useMemo(
    () =>
      search
        ? options.filter((option) => option.label.toLowerCase().includes(search.toLowerCase()))
        : options,
    [options, search],
  );

  const [movedTo, setMovedTo] = useState<string>();
  const highlightScope = isOpen ? `${search}/${currentValue}` : undefined;
  const [lastHighlightScope, setLastHighlightScope] = useState(highlightScope);
  if (highlightScope !== lastHighlightScope) {
    setLastHighlightScope(highlightScope);
    if (isOpen) setMovedTo(undefined);
  }
  const highlightedIndex = getHighlightedIndex(filteredOptions, movedTo, currentValue);

  const setOpenState = useCallback(
    (nextOpen: boolean) => {
      if (!isOpenControlled) setInternalOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [isOpenControlled, onOpenChange],
  );

  const setValue = useCallback(
    (nextValue: string) => {
      if (!isControlled) setInternalValue(nextValue);
      onChange?.(nextValue);
    },
    [isControlled, onChange],
  );

  useEffect(() => {
    if (!isOpen) return;

    requestAnimationFrame(() => {
      inputRef.current?.focus();
      if (disallowCustomValue && !search && selectedOption?.label) {
        inputRef.current?.select();
      }
    });
  }, [isOpen, disallowCustomValue, search, selectedOption?.label]);

  const handleSelect = useCallback(
    (option: SelectOptionType) => {
      if (disabled || option.disabled) return;

      setValue(option.value);
      setSearch('');
      setOpenState(false);
    },
    [disabled, setValue, setOpenState],
  );

  const handleClear = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();

      setValue('');
      setSearch('');
      onClear?.();
      setOpenState(false);
    },
    [setValue, onClear, setOpenState],
  );

  const handleInputChange = useCallback(
    (nextValue: string) => {
      if (disabled) return;

      if (!disallowCustomValue) {
        setValue(nextValue);
      } else if (nextValue === '') {
        setValue('');
      }

      setSearch(nextValue);
    },
    [disabled, disallowCustomValue, setValue],
  );

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (disabled) return;

      if (!nextOpen && disallowCustomValue) setSearch('');

      setOpenState(nextOpen);
    },
    [disabled, disallowCustomValue, setOpenState],
  );

  const moveHighlight = useCallback(
    (direction: 1 | -1) =>
      setMovedTo(
        filteredOptions[getNextEnabledIndex(filteredOptions, highlightedIndex, direction)]?.value,
      ),
    [filteredOptions, highlightedIndex],
  );

  const handleInputKeyDown = useCallback<KeyboardEventHandler<HTMLInputElement>>(
    (event) => {
      switch (event.key) {
        case 'ArrowDown': {
          event.preventDefault();
          if (!isOpen) {
            setOpenState(true);
          } else {
            moveHighlight(1);
          }
          break;
        }
        case 'ArrowUp': {
          event.preventDefault();
          if (isOpen) {
            moveHighlight(-1);
          }
          break;
        }
        case 'Enter': {
          event.preventDefault();
          if (
            isOpen &&
            filteredOptions[highlightedIndex] &&
            !filteredOptions[highlightedIndex].disabled
          ) {
            handleSelect(filteredOptions[highlightedIndex]);
          } else if (!disallowCustomValue) {
            setOpenState(false);
          }
          break;
        }
        case 'Escape': {
          event.preventDefault();
          setSearch('');
          setOpenState(false);
          break;
        }
        case 'Tab': {
          if (isOpen) {
            if (disallowCustomValue) setSearch('');
            setOpenState(false);
          }
          break;
        }
      }
    },
    [
      isOpen,
      disallowCustomValue,
      filteredOptions,
      handleSelect,
      highlightedIndex,
      moveHighlight,
      setOpenState,
    ],
  );

  const handleInputBlur = useCallback<FocusEventHandler<HTMLInputElement>>(() => {
    if (disallowCustomValue) setSearch('');

    setOpenState(false);
  }, [disallowCustomValue, setOpenState]);

  const getOptionId = useCallback((index: number) => `${contentId}-option-${index}`, [contentId]);

  const handleItemMouseEnter = useCallback(
    (index: number) => setMovedTo(filteredOptions[index]?.value),
    [filteredOptions],
  );

  return {
    contentId,
    open: isOpen,
    onOpenChange: handleOpenChange,
    options,
    inputRef,
    currentValue,
    search,
    disallowCustomValue,
    displayedLabel: selectedOption?.label ?? (disallowCustomValue ? '' : currentValue),
    inputValue: disallowCustomValue
      ? search || selectedOption?.label || ''
      : (selectedOption?.label ?? currentValue),
    hasClearButton: Boolean(clearable && !disabled && (currentValue !== '' || search !== '')),
    filteredOptions,
    highlightedIndex,
    getOptionId,
    activeDescendantId:
      isOpen && filteredOptions[highlightedIndex] ? getOptionId(highlightedIndex) : undefined,
    onInputChange: handleInputChange,
    onInputKeyDown: handleInputKeyDown,
    onInputBlur: handleInputBlur,
    onSelect: handleSelect,
    onItemMouseEnter: handleItemMouseEnter,
    onClear: handleClear,
  };
}

export const useComboBoxContext = () => {
  const context = useContext(ComboBoxContext);

  if (context === undefined) {
    throw new Error('useComboBoxContext must be used within a ComboBox');
  }

  return context;
};
