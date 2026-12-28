import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { RiArrowLeftSLine, RiArrowRightSLine } from '@remixicon/react';
import { forwardRef, useMemo, useRef } from 'react';
import { IconButton } from 'src/components/button/IconButton';
import { getPagesToDisplay } from 'src/lib/pagination-range';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { usePaginationContext } from './Pagination.context';
import { usePageFocusAfterPick } from './Pagination.hooks';
import type { PaginationNumbersProps } from './Pagination.types';
import { PaginationNumbersItem } from './PaginationNumbersItem';

const PaginationNumbers = forwardRef<HTMLDivElement, PaginationNumbersProps>(
  function PaginationNumbers({ className, defaultMotion, ...props }, forwardedRef) {
    const {
      localActivePage,
      pagesCount,
      maxVisiblePages,
      onChange,
      prevPageAriaLabel,
      nextPageAriaLabel,
      motion: paginationMotion,
    } = usePaginationContext();
    const motion = useDefaultMotion(defaultMotion ?? paginationMotion);
    const containerRef = useRef<HTMLDivElement>(null);
    const composedRef = useComposedRefs(forwardedRef, containerRef);
    const { registerPage, focusPageWhenActive, getPageElement } = usePageFocusAfterPick(
      localActivePage,
      containerRef,
      '[role="combobox"]',
    );

    const pagesToDisplay = useMemo(
      () => getPagesToDisplay(localActivePage, pagesCount, maxVisiblePages),
      [localActivePage, pagesCount, maxVisiblePages],
    );

    if (!pagesToDisplay?.length) {
      return null;
    }

    const buttonSizeClassName = 'size-ws-14 p-0 flex-shrink-0';

    const handleEllipsisClose = (event: Event, selectedPage: number) => {
      focusPageWhenActive(null);
      const button = getPageElement(selectedPage);
      if (button?.getAttribute('aria-current') !== 'page') {
        focusPageWhenActive(selectedPage);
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
          onClick={() => onChange(localActivePage - 1)}
          className={buttonSizeClassName}
        />
        <ul className="gap-ws-5 flex">
          {pagesToDisplay.map((page, index) => (
            <PaginationNumbersItem
              key={page}
              page={page}
              previousPage={pagesToDisplay[index - 1]}
              isActive={localActivePage === page}
              onChange={onChange}
              pageButtonRef={(button) => registerPage(page, button)}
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
          onClick={() => onChange(localActivePage + 1)}
          className={buttonSizeClassName}
        />
      </div>
    );
  },
);

PaginationNumbers.displayName = 'Pagination.Numbers';

export { PaginationNumbers };
