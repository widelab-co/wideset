import { RiArrowDownSLine } from '@remixicon/react';
import { type FocusEvent, useId, useMemo, useRef } from 'react';
import { DropdownMenu } from 'src/components/dropdown/DropdownMenu';
import {
  selectTriggerIconVariants,
  selectTriggerMotionVariants,
  selectTriggerVariants,
} from 'src/components/select/Select.variants';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { PaginationPageMenuContext, usePaginationContext } from './Pagination.context';
import type { PaginationPageMenuProps } from './Pagination.types';
import { paginationPageMenuContentClassName } from './Pagination.variants';

const PaginationPageMenu = ({
  ref,
  'aria-label': ariaLabel,
  className,
  children,
  defaultMotion,
  ...props
}: PaginationPageMenuProps) => {
  const { localActivePage, pagesCount, ofLabel, motion: paginationMotion } = usePaginationContext();
  const motion = useDefaultMotion(defaultMotion ?? paginationMotion);
  const triggerId = useId();
  const totalId = useId();
  const currentItem = useRef<HTMLElement | null>(null);
  const pageMenuContext = useMemo(
    () => ({
      registerCurrentItem: (element: HTMLElement | null) => {
        currentItem.current = element;
      },
    }),
    [],
  );

  const focusCurrentPage = (event: FocusEvent<HTMLDivElement>) => {
    const item = currentItem.current;
    const menu = event.currentTarget;
    const focusCameFromMenu =
      event.relatedTarget instanceof Node && menu.contains(event.relatedTarget);
    if (event.target !== menu || focusCameFromMenu || !item) return;

    event.preventDefault();
    item.focus({ preventScroll: true });
    const menuBox = menu.getBoundingClientRect();
    const itemBox = item.getBoundingClientRect();
    menu.scrollTop += itemBox.top - menuBox.top - (menuBox.height - itemBox.height) / 2;
  };

  return (
    <li
      data-slot="pagination-page-menu"
      className={cn('gap-ws-7 flex items-center', className)}
      {...props}
      ref={ref}
    >
      <DropdownMenu>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            id={triggerId}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabel ? undefined : `${triggerId} ${totalId}`}
            className={cn(
              selectTriggerVariants({ size: 'sm' }),
              selectTriggerMotionVariants({ enabled: motion }),
              'w-ws-21',
            )}
          >
            {localActivePage}
            <RiArrowDownSLine
              aria-hidden="true"
              focusable="false"
              className={selectTriggerIconVariants({ size: 'sm' })}
            />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Content
          align="start"
          defaultMotion={motion}
          className={paginationPageMenuContentClassName}
          onFocus={focusCurrentPage}
        >
          <PaginationPageMenuContext.Provider value={pageMenuContext}>
            {children}
          </PaginationPageMenuContext.Provider>
        </DropdownMenu.Content>
      </DropdownMenu>
      <span id={totalId} className="text-ws-static-base typography-label-sm whitespace-nowrap">
        {ofLabel} {pagesCount}
      </span>
    </li>
  );
};

PaginationPageMenu.displayName = 'Pagination.PageMenu';

export { PaginationPageMenu };
