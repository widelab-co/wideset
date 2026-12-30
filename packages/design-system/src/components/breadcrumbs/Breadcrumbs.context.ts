import { createContext, useContext } from 'react';

export type BreadcrumbsEntryContextValue = {
  isCurrent: boolean;
};

export const BreadcrumbsEntryContext = createContext<BreadcrumbsEntryContextValue | null>(null);

export const useBreadcrumbsEntry = () => useContext(BreadcrumbsEntryContext);
