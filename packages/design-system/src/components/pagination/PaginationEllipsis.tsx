import { Button } from 'src/components/button/Button';
import { DropdownMenu } from 'src/components/dropdown/DropdownMenu';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { usePaginationContext } from './Pagination.context';
import type { PaginationEllipsisProps } from './Pagination.types';
import {
  paginationEllipsisContentClassName,
  paginationEllipsisTriggerClassName,
  paginationPageControlClassName,
} from './Pagination.variants';

const PaginationEllipsis = ({
  ref,
  pages,
  'aria-label': ariaLabel,
  className,
  children,
  defaultMotion,
  ...props
}: PaginationEllipsisProps) => {
  const {
    selectPageAriaLabel,
    ellipsisPlaceholder,
    motion: paginationMotion,
  } = usePaginationContext();
  const motion = useDefaultMotion(defaultMotion ?? paginationMotion);

  if (!pages.length) return null;

  return (
    <li data-slot="pagination-ellipsis" className={cn('flex', className)} {...props} ref={ref}>
      <DropdownMenu>
        <DropdownMenu.Trigger asChild>
          <Button
            aria-label={ariaLabel ?? selectPageAriaLabel(pages[0], pages[pages.length - 1])}
            preset="ghost"
            size="sm"
            variant="secondary"
            defaultMotion={motion}
            className={cn(paginationPageControlClassName, paginationEllipsisTriggerClassName)}
          >
            {ellipsisPlaceholder}
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Content
          align="center"
          defaultMotion={motion}
          className={paginationEllipsisContentClassName}
        >
          {children}
        </DropdownMenu.Content>
      </DropdownMenu>
    </li>
  );
};

PaginationEllipsis.displayName = 'Pagination.Ellipsis';

export { PaginationEllipsis };
