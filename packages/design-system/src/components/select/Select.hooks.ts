import { type FocusEvent, type KeyboardEvent, type PointerEvent, useRef } from 'react';

const OPTION = '[role="option"]';

const getSearchInput = (content: HTMLElement) =>
  content.querySelector<HTMLInputElement>('[data-slot="select-search"] input');

const getEnabledOptions = (content: HTMLElement) =>
  Array.from(content.querySelectorAll<HTMLElement>(`${OPTION}:not([aria-disabled="true"])`));

const isShortcut = (event: KeyboardEvent) =>
  (event.ctrlKey || event.metaKey) && !event.getModifierState('AltGraph');

const isTypingKey = (event: KeyboardEvent) =>
  !isShortcut(event) && (event.key.length === 1 || event.key === 'Backspace');

const focusAtEnd = (input: HTMLInputElement) => {
  input.focus();
  input.setSelectionRange(input.value.length, input.value.length);
};

/** Keeps focus in the search field of a Select's content until an arrow key moves it to an option. Does nothing when the content has no search field. */
export const useSearchFocus = () => {
  const isMovingToOption = useRef(false);
  const hoveredOption = useRef<HTMLElement | null>(null);

  const moveToOption = (option: HTMLElement | undefined) => {
    isMovingToOption.current = true;
    option?.focus();
    isMovingToOption.current = false;
  };

  const onKeyDownCapture = (event: KeyboardEvent<HTMLDivElement>) => {
    const input = getSearchInput(event.currentTarget);
    if (!input || event.nativeEvent.isComposing) return;

    const target = event.target as HTMLElement;
    const options = getEnabledOptions(event.currentTarget);

    if (target === input) {
      const hovered = hoveredOption.current;
      hoveredOption.current = null;

      if (event.key === 'Enter' && hovered?.isConnected) {
        event.preventDefault();
        event.stopPropagation();
        moveToOption(hovered);
        hovered.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
        );
        return;
      }

      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      event.stopPropagation();

      const hoveredIndex = hovered ? options.indexOf(hovered) : -1;
      if (event.key === 'ArrowDown') {
        moveToOption(options[Math.min(hoveredIndex + 1, options.length - 1)]);
      } else if (hoveredIndex !== 0) {
        moveToOption(options[(hoveredIndex < 0 ? options.length : hoveredIndex) - 1]);
      }
      return;
    }

    if (target.closest('[data-slot="select-search"]')) return;

    const returnsToSearch =
      (event.key === 'Tab' && event.shiftKey) || (event.key === 'ArrowUp' && target === options[0]);

    if (returnsToSearch) {
      event.preventDefault();
      event.stopPropagation();
      focusAtEnd(input);
      return;
    }

    if (isTypingKey(event)) {
      event.stopPropagation();
      focusAtEnd(input);
    }
  };

  // Keep: Radix focuses the selected option when the list is placed or that option remounts
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (isMovingToOption.current) return;

    const input = getSearchInput(event.currentTarget);
    if (!input) return;

    const option = event.target.closest<HTMLElement>(OPTION);
    const isFromSearch = event.relatedTarget === input;
    const isFromOption = event.relatedTarget?.closest(OPTION) != null;
    const isRadixMove = !isFromOption && (!isFromSearch || option?.dataset.state === 'checked');

    if (event.target === event.currentTarget || (option && isRadixMove)) input.focus();
  };

  // Keep: Radix focuses the option under the mouse, which takes the caret out of the field
  const onPointerMoveCapture = (event: PointerEvent<HTMLDivElement>) => {
    const input = getSearchInput(event.currentTarget);
    if (!input || input !== document.activeElement || event.buttons !== 0) return;

    event.preventDefault();
    const option = (event.target as HTMLElement).closest<HTMLElement>(OPTION);
    hoveredOption.current = option?.getAttribute('aria-disabled') === 'true' ? null : option;
  };

  const forgetHoveredOption = () => {
    hoveredOption.current = null;
  };

  return { onKeyDownCapture, onFocus, onPointerMoveCapture, forgetHoveredOption };
};
