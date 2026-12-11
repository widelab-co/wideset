import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';
import { forwardRef, useEffect, useMemo, useRef } from 'react';
import { IconButton } from 'src/components/button/IconButton';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { usePaginationContext } from './Pagination.context';
import { getPagesToDisplay } from './Pagination.logic';
import type { PaginationNumbersProps } from './Pagination.types';
import { PaginationNumbersItem } from './PaginationNumbersItem';

const PaginationNumbers = forwardRef<HTMLDivElement, PaginationNumbersProps>(
  function PaginationNumbers({ className, defaultMotion, ...props }, forwardedRef) {
    const {
      localActivePage,
      pagesCount,
      getPageHref,
      maxVisiblePages,
      onChange,
      prevPageAriaLabel,
      nextPageAriaLabel,
      motion: paginationMotion,
    } = usePaginationContext();
    const motion = useDefaultMotion(defaultMotion ?? paginationMotion);
    const containerRef = useRef<HTMLDivElement>(null);
    const composedRef = useComposedRefs(forwardedRef, containerRef);
    const pageButtons = useRef(new Map<number, HTMLButtonElement>());
    const pendingFocusPage = useRef<number | null>(null);

    useEffect(() => {
      const page = pendingFocusPage.current;
      pendingFocusPage.current = null;
      if (page === null || page !== localActivePage) return;

      const button = pageButtons.current.get(page);
      if (!button) return;

      const { activeElement, body } = button.ownerDocument;
      const focusIsOnEllipsis =
        activeElement?.getAttribute('role') === 'combobox' &&
        containerRef.current?.contains(activeElement);

      if (activeElement === body || focusIsOnEllipsis) {
        button.focus({ preventScroll: true });
      }
    }, [localActivePage]);

    const pagesToDisplay = useMemo(
      () => getPagesToDisplay(localActivePage, pagesCount, maxVisiblePages),
      [localActivePage, pagesCount, maxVisiblePages],
    );

    if (!pagesToDisplay?.length) {
      return null;
    }

    const buttonSizeClassName = 'size-ws-14 p-0 flex-shrink-0';
    const previousHref = localActivePage > 1 ? getPageHref?.(localActivePage - 1) : undefined;
    const nextHref = localActivePage < pagesCount ? getPageHref?.(localActivePage + 1) : undefined;

    const handleEllipsisClose = (event: Event, selectedPage: number) => {
      pendingFocusPage.current = null;
      const button = pageButtons.current.get(selectedPage);
      if (button?.getAttribute('aria-current') !== 'page') {
        pendingFocusPage.current = selectedPage;
        return;
      }

      event.preventDefault();
      button.focus({ preventScroll: true });
    };

    return (
      <div
        data-slot="pagination-numbers"
        className={cn('gap-ws-7 ml-auto flex items-center', className)}
        {...props}
        ref={composedRef}
      >
        <IconButton
          aria-label={prevPageAriaLabel}
          preset="ghost"
          size="sm"
          variant="secondary"
          defaultMotion={motion}
          icon={RiArrowLeftSLine}
          disabled={localActivePage <= 1}
          asChild={previousHref !== undefined}
          onClick={previousHref === undefined ? () => onChange(localActivePage - 1) : undefined}
          className={buttonSizeClassName}
        >
          {previousHref !== undefined && (
            <a href={previousHref}>
              <span className="sr-only">{prevPageAriaLabel}</span>
            </a>
          )}
        </IconButton>
        <ul className="gap-ws-5 flex">
          {pagesToDisplay.map((page, index) => (
            <PaginationNumbersItem
              key={page}
              page={page}
              previousPage={pagesToDisplay[index - 1]}
              isActive={localActivePage === page}
              onChange={onChange}
              pageButtonRef={(button) => {
                if (button) {
                  pageButtons.current.set(page, button);
                } else {
                  pageButtons.current.delete(page);
                }
              }}
              onEllipsisClose={handleEllipsisClose}
              buttonSizeClassName={buttonSizeClassName}
              defaultMotion={motion}
            />
          ))}
        </ul>
        <IconButton
          aria-label={nextPageAriaLabel}
          preset="ghost"
          size="sm"
          variant="secondary"
          defaultMotion={motion}
          icon={RiArrowRightSLine}
          disabled={localActivePage >= pagesCount}
          asChild={nextHref !== undefined}
          onClick={nextHref === undefined ? () => onChange(localActivePage + 1) : undefined}
          className={buttonSizeClassName}
        >
          {nextHref !== undefined && (
            <a href={nextHref}>
              <span className="sr-only">{nextPageAriaLabel}</span>
            </a>
          )}
        </IconButton>
      </div>
    );
  },
);

PaginationNumbers.displayName = 'Pagination.Numbers';

export { PaginationNumbers };
