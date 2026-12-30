import { useComposedRefs } from '@radix-ui/react-compose-refs';
import type React from 'react';
import { type RefObject, useLayoutEffect, useRef } from 'react';
import { cn } from 'src/lib/utils';

import { Search } from '../search/Search';
import type { SelectSearchProps } from './Select.types';
import { selectSearchVariants } from './Select.variants';

// Keep: Radix focuses the selected option when the content is placed or that option remounts
const refocusAfterRadix = (inputRef: RefObject<HTMLInputElement | null>) =>
  setTimeout(() => inputRef.current?.focus(), 0);

export const SelectSearch = ({ ref, value, onChange, onClear, className }: SelectSearchProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const searchRef = useComposedRefs(ref, inputRef);

  useLayoutEffect(() => {
    refocusAfterRadix(inputRef);
  }, []);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    refocusAfterRadix(inputRef);
  };

  const handleClear = () => {
    onClear?.();
    refocusAfterRadix(inputRef);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const viewport = event.currentTarget.closest('[data-radix-select-viewport]');
      const items = Array.from(
        viewport?.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])') ??
          [],
      );
      if (items.length === 0) return;
      (event.key === 'ArrowDown' ? items[0] : items[items.length - 1]).focus();
      return;
    }
    event.stopPropagation();
  };

  return (
    <Search
      ref={searchRef}
      data-slot="select-search"
      className={cn(selectSearchVariants(), className)}
      value={value}
      size="sm"
      onChange={handleChange}
      onClear={handleClear}
      onKeyDown={handleKeyDown}
    />
  );
};

SelectSearch.displayName = 'Select.Search';
