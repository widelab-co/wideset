import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { useCallback } from 'react';
import { Button } from 'src/components/button/Button';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { usePaginationContext, usePaginationPagesContext } from './Pagination.context';
import type { PaginationLinkProps } from './Pagination.types';
import { paginationPageControlClassName } from './Pagination.variants';

const PaginationLink = ({
  ref: forwardedRef,
  page,
  asChild = false,
  className,
  children,
  defaultMotion,
  ...props
}: PaginationLinkProps) => {
  const { localActivePage, motion: paginationMotion } = usePaginationContext();
  const { registerPageLink } = usePaginationPagesContext();
  const motion = useDefaultMotion(defaultMotion ?? paginationMotion);
  const registerRef = useCallback(
    (element: HTMLAnchorElement | null) => registerPageLink(page, element),
    [page, registerPageLink],
  );
  const ref = useComposedRefs(forwardedRef, registerRef);
  const isActive = page === localActivePage;
  const Comp = asChild ? Slot : 'a';

  return (
    <li>
      <Button
        asChild
        aria-current={isActive ? 'page' : undefined}
        preset={isActive ? 'filled' : 'ghost'}
        size="sm"
        variant="secondary"
        defaultMotion={motion}
        className={cn(paginationPageControlClassName, className)}
      >
        <Comp data-slot="pagination-link" {...props} ref={ref}>
          {asChild ? <Slottable>{children}</Slottable> : null}
          <span className="px-ws-2">{page}</span>
        </Comp>
      </Button>
    </li>
  );
};

PaginationLink.displayName = 'Pagination.Link';

export { PaginationLink };
