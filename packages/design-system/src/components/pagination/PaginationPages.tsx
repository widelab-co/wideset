import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { cn } from 'src/lib/utils';

import { PaginationPagesContext, usePaginationContext } from './Pagination.context';
import type { PaginationPagesProps } from './Pagination.types';

const PaginationPages = ({ ref: forwardedRef, className, ...props }: PaginationPagesProps) => {
  const { type, localActivePage } = usePaginationContext();
  const listRef = useRef<HTMLUListElement>(null);
  const composedRef = useComposedRefs(forwardedRef, listRef);
  const pageLinks = useRef(new Map<number, HTMLElement>());
  const pendingFocusPage = useRef<number | null>(null);

  useEffect(() => {
    const page = pendingFocusPage.current;
    pendingFocusPage.current = null;
    if (page === null || page !== localActivePage) return;

    const link = pageLinks.current.get(page);
    if (!link) return;

    const { activeElement, body } = link.ownerDocument;
    const focusIsOnEllipsis =
      activeElement?.closest('[data-slot="pagination-ellipsis"]') &&
      listRef.current?.contains(activeElement);

    if (activeElement === body || focusIsOnEllipsis) {
      link.focus({ preventScroll: true });
    }
  }, [localActivePage]);

  const registerPageLink = useCallback((page: number, element: HTMLElement | null) => {
    if (element) {
      pageLinks.current.set(page, element);
    } else {
      pageLinks.current.delete(page);
    }
  }, []);

  const focusPageWhenActive = useCallback((page: number) => {
    pendingFocusPage.current = page;
  }, []);

  const pagesContext = useMemo(
    () => ({ registerPageLink, focusPageWhenActive }),
    [registerPageLink, focusPageWhenActive],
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
