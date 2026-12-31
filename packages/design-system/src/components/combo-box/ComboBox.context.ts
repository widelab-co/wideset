import {
  createContext,
  type FocusEventHandler,
  type KeyboardEventHandler,
  type MouseEvent,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { SelectOptionType } from '../select/Select.types';
import type {
  ComboBoxContextValue,
  ComboBoxFilter,
  ComboBoxRootProps,
  ComboBoxTriggerProps,
} from './ComboBox.types';

export const ComboBoxContext = createContext<ComboBoxContextValue | undefined>(undefined);

/** Trigger props set on `ComboBox`; `null` inside a trigger or the list. */
export const ComboBoxRootPropsContext = createContext<ComboBoxTriggerProps | null>(null);

const labelContains: ComboBoxFilter = (option, search) =>
  option.label.toLowerCase().includes(search.toLowerCase());

export function useCreateComboBoxContextValue({
  options = [],
  value,
  defaultValue,
  clearable,
  filter = labelContains,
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

  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const focusedBeforeClose = useRef<Element | null>(null);

  const selectedOption = useMemo(
    () => options.find((option) => option.value === currentValue),
    [currentValue, options],
  );

  const [previousValue, setPreviousValue] = useState(currentValue);
  if (previousValue !== currentValue) {
    setPreviousValue(currentValue);
    if (search !== currentValue && (selectedOption || currentValue === '')) setSearch('');
  }

  const filteredOptions = useMemo(
    () => (search ? options.filter((option) => filter(option, search)) : options),
    [filter, options, search],
  );

  const getFirstEnabledIndex = useCallback(
    () => filteredOptions.findIndex((option) => !option.disabled),
    [filteredOptions],
  );

  const getLastEnabledIndex = useCallback(() => {
    for (let index = filteredOptions.length - 1; index >= 0; index -= 1) {
      if (!filteredOptions[index]?.disabled) return index;
    }

    return -1;
  }, [filteredOptions]);

  const selectedEnabledIndex = filteredOptions.findIndex(
    (option) => option.value === currentValue && !option.disabled,
  );
  const initialIndex = selectedEnabledIndex >= 0 ? selectedEnabledIndex : getFirstEnabledIndex();
  const listedOptionsKey = JSON.stringify(
    filteredOptions.map((option) => [option.value, Boolean(option.disabled)]),
  );

  const setOpenState = useCallback(
    (nextOpen: boolean) => {
      if (!isOpenControlled) setInternalOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [isOpenControlled, onOpenChange],
  );

  const returnFocus = useCallback((focusedBefore: Element) => {
    const focused = document.activeElement;
    if (focused === focusedBefore || focused === document.body) triggerRef.current?.focus();
  }, []);

  const closeAndReturnFocus = useCallback(
    (beforeClose?: () => void) => {
      const focusedBefore = document.activeElement ?? document.body;
      beforeClose?.();
      setOpenState(false);

      if (isOpen) focusedBeforeClose.current = focusedBefore;
      else returnFocus(focusedBefore);
    },
    [isOpen, returnFocus, setOpenState],
  );

  useLayoutEffect(() => {
    if (!isOpen && focusedBeforeClose.current) returnFocus(focusedBeforeClose.current);
    focusedBeforeClose.current = null;
  }, [isOpen, returnFocus]);

  const setValue = useCallback(
    (nextValue: string) => {
      if (!isControlled) setInternalValue(nextValue);
      onChange?.(nextValue);
    },
    [isControlled, onChange],
  );

  useEffect(() => {
    if (isOpen) setHighlightedIndex(initialIndex);
  }, [isOpen, search, currentValue, listedOptionsKey, initialIndex]);

  useEffect(() => {
    if (!isOpen) return;

    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  const handleSelect = useCallback(
    (option: SelectOptionType) => {
      if (disabled || option.disabled) return;

      closeAndReturnFocus(() => {
        setValue(option.value);
        setSearch('');
      });
    },
    [disabled, setValue, closeAndReturnFocus],
  );

  const handleClear = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();

      closeAndReturnFocus(() => {
        setValue('');
        setSearch('');
        onClear?.();
      });
    },
    [setValue, onClear, closeAndReturnFocus],
  );

  const handleInputChange = useCallback(
    (nextValue: string) => {
      if (disabled) return;

      setValue(nextValue);
      setSearch(nextValue);
    },
    [disabled, setValue],
  );

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (disabled) return;

      if (nextOpen && selectedOption) setSearch('');
      setOpenState(nextOpen);
    },
    [disabled, selectedOption, setOpenState],
  );

  const getNextEnabledIndex = useCallback(
    (currentIndex: number, direction: 1 | -1): number => {
      if (!filteredOptions.length) return -1;

      if (currentIndex < 0) {
        return direction === 1 ? getFirstEnabledIndex() : getLastEnabledIndex();
      }

      for (let step = 1; step <= filteredOptions.length; step += 1) {
        const nextIndex =
          (currentIndex + step * direction + filteredOptions.length) % filteredOptions.length;
        if (!filteredOptions[nextIndex]?.disabled) return nextIndex;
      }

      return currentIndex;
    },
    [filteredOptions, getFirstEnabledIndex, getLastEnabledIndex],
  );

  const handleEscape = useCallback(() => {
    setSearch('');
    closeAndReturnFocus();
  }, [closeAndReturnFocus]);

  const handleInputKeyDown = useCallback<KeyboardEventHandler<HTMLInputElement>>(
    (event) => {
      if (event.nativeEvent.isComposing) return;

      switch (event.key) {
        case 'ArrowDown': {
          event.preventDefault();
          if (!isOpen) {
            setOpenState(true);
          } else {
            setHighlightedIndex((previousIndex) => getNextEnabledIndex(previousIndex, 1));
          }
          break;
        }
        case 'ArrowUp': {
          event.preventDefault();
          if (isOpen) {
            setHighlightedIndex((previousIndex) => getNextEnabledIndex(previousIndex, -1));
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
          } else {
            closeAndReturnFocus();
          }
          break;
        }
        case 'Escape': {
          event.preventDefault();
          handleEscape();
          break;
        }
        case 'Tab': {
          if (isOpen) setOpenState(false);
          break;
        }
      }
    },
    [
      isOpen,
      closeAndReturnFocus,
      handleEscape,
      filteredOptions,
      getNextEnabledIndex,
      handleSelect,
      highlightedIndex,
      setOpenState,
    ],
  );

  const handleInputBlur = useCallback<FocusEventHandler<HTMLInputElement>>(() => {
    setOpenState(false);
  }, [setOpenState]);

  const getOptionId = useCallback((index: number) => `${contentId}-option-${index}`, [contentId]);

  const handleItemMouseEnter = useCallback((index: number) => {
    if (index < 0) return;

    setHighlightedIndex(index);
  }, []);

  return {
    contentId,
    open: isOpen,
    onOpenChange: handleOpenChange,
    options,
    inputRef,
    triggerRef,
    currentValue,
    search,
    displayedLabel: selectedOption?.label ?? currentValue,
    inputValue: search === currentValue ? search : (selectedOption?.label ?? currentValue),
    hasClearButton: Boolean(clearable && !disabled && (currentValue !== '' || search !== '')),
    filteredOptions,
    highlightedIndex,
    getOptionId,
    activeDescendantId:
      isOpen && filteredOptions[highlightedIndex] ? getOptionId(highlightedIndex) : undefined,
    onInputChange: handleInputChange,
    onInputKeyDown: handleInputKeyDown,
    onInputBlur: handleInputBlur,
    onEscape: handleEscape,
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
