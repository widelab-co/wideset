import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { useMemo, useRef } from 'react';
import { cn } from 'src/lib/utils';

import { PaginationPagesContext, usePaginationContext } from './Pagination.context';
import { usePageFocusAfterPick } from './Pagination.hooks';
import type { PaginationPagesProps } from './Pagination.types';

const PaginationPages = ({ ref: forwardedRef, className, ...props }: PaginationPagesProps) => {
  const { type, localActivePage } = usePaginationContext();
  const listRef = useRef<HTMLUListElement>(null);
  const composedRef = useComposedRefs(forwardedRef, listRef);
  const { registerPage, focusPageWhenActive } = usePageFocusAfterPick(
    localActivePage,
    listRef,
    '[data-slot="pagination-ellipsis"]',
  );

  const pagesContext = useMemo(
    () => ({ registerPageLink: registerPage, focusPageWhenActive }),
    [registerPage, focusPageWhenActive],
  );

  return (
    <PaginationPagesContext.Provider value={pagesContext}>
      <ul
        data-slot="pagination-pages"
        className={cn(
          type === 'overflow' ? 'gap-ws-9' : 'gap-ws-5',
          'ml-auto flex items-center',
          className,
        )}
        {...props}
        ref={composedRef}
      />
    </PaginationPagesContext.Provider>
  );
};

PaginationPages.displayName = 'Pagination.Pages';

export { PaginationPages };
