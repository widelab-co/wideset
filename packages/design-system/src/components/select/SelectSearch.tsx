import type React from 'react';
import { cn } from 'src/lib/utils';

import { Search } from '../search/Search';
import { useSelectContext } from './Select.context';
import type { SelectSearchProps } from './Select.types';
import { selectSearchVariants } from './Select.variants';

export const SelectSearch = ({ ref, value, onChange, onClear, className }: SelectSearchProps) => {
  const { motion } = useSelectContext();

  const keepFromRadixTypeahead = (event: React.KeyboardEvent<HTMLInputElement>) =>
    event.stopPropagation();

  return (
    <Search
      ref={ref}
      data-slot="select-search"
      className={cn(selectSearchVariants(), className)}
      value={value}
      size="sm"
      onChange={onChange}
      onClear={onClear}
      onKeyDown={keepFromRadixTypeahead}
      defaultMotion={motion}
    />
  );
};

SelectSearch.displayName = 'Select.Search';
