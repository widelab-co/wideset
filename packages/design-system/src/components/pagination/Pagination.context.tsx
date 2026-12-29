import { createContext, useContext } from 'react';

import type {
  PaginationContextValue,
  PaginationPageMenuContextValue,
  PaginationPagesContextValue,
} from './Pagination.types';

const PaginationContext = createContext<PaginationContextValue | undefined>(undefined);

const usePaginationContext = () => {
  const context = useContext(PaginationContext);

  if (context === undefined) {
    throw new Error('usePaginationContext must be used within a <Pagination>');
  }

  return context;
};

const PaginationPagesContext = createContext<PaginationPagesContextValue | undefined>(undefined);

const usePaginationPagesContext = () => {
  const context = useContext(PaginationPagesContext);

  if (context === undefined) {
    throw new Error('usePaginationPagesContext must be used within a <Pagination.Pages>');
  }

  return context;
};

const PaginationPageMenuContext = createContext<PaginationPageMenuContextValue | null>(null);

export {
  PaginationContext,
  PaginationPageMenuContext,
  PaginationPagesContext,
  usePaginationContext,
  usePaginationPagesContext,
};
