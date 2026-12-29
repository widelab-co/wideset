import { useComposedRefs } from '@radix-ui/react-compose-refs';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { RiCheckLine } from '@remixicon/react';
import { type MouseEvent, useCallback, useContext } from 'react';
import { dropdownMenuItemClassName } from 'src/components/dropdown/DropdownMenu.variants';
import { ListItem } from 'src/components/list-item/ListItem';
import {
  listItemCheckVariants,
  listItemMotionVariants,
  listItemVariants,
} from 'src/components/list-item/ListItem.variants';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import {
  PaginationPageMenuContext,
  usePaginationContext,
  usePaginationPagesContext,
} from './Pagination.context';
import type { PaginationMenuItemProps } from './Pagination.types';

const PaginationMenuItem = ({
  ref,
  page,
  asChild = false,
  className,
  children,
  defaultMotion,
  onClick,
  ...props
}: PaginationMenuItemProps) => {
  const { localActivePage, motion: paginationMotion } = usePaginationContext();
  const { focusPageWhenActive } = usePaginationPagesContext();
  const motion = useDefaultMotion(defaultMotion ?? paginationMotion);
  const isActive = page === localActivePage;
  const pageMenu = useContext(PaginationPageMenuContext);
  const registerCurrentItem = useCallback(
    (element: HTMLElement | null) => {
      if (isActive) pageMenu?.registerCurrentItem(element);
    },
    [isActive, pageMenu],
  );
  const composedRef = useComposedRefs(ref, registerCurrentItem);
  const keepFocusIntent = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const opensElsewhere =
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.currentTarget.getAttribute('target') === '_blank';
    focusPageWhenActive(opensElsewhere ? null : page);
  };
  const Comp = asChild ? Slot : 'a';

  return (
    <DropdownMenuPrimitive.Item asChild textValue={String(page)}>
      <Comp
        data-slot="pagination-menu-item"
        data-state={isActive ? 'checked' : undefined}
        aria-current={isActive ? 'page' : undefined}
        className={cn(
          dropdownMenuItemClassName,
          listItemVariants(),
          listItemMotionVariants({ enabled: motion }),
          className,
        )}
        {...props}
        onClick={keepFocusIntent}
        ref={composedRef}
      >
        {asChild ? <Slottable>{children}</Slottable> : null}
        <ListItem.Label>{page}</ListItem.Label>
        {isActive ? (
          <RiCheckLine aria-hidden="true" focusable="false" className={listItemCheckVariants()} />
        ) : null}
      </Comp>
    </DropdownMenuPrimitive.Item>
  );
};

PaginationMenuItem.displayName = 'Pagination.MenuItem';

export { PaginationMenuItem };
