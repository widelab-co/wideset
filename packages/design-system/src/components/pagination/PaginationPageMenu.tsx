import { RiArrowDownSLine } from '@remixicon/react';
import { useId } from 'react';
import { DropdownMenu } from 'src/components/dropdown/DropdownMenu';
import {
  selectTriggerIconVariants,
  selectTriggerMotionVariants,
  selectTriggerVariants,
} from 'src/components/select/Select.variants';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { usePaginationContext } from './Pagination.context';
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
        >
          {children}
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
