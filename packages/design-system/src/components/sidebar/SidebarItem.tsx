import { Slot, Slottable } from '@radix-ui/react-slot';
import * as React from 'react';
import { cn } from 'src/lib/utils';

import { useSidebarContext } from './Sidebar.context';
import type { SidebarItemProps } from './Sidebar.types';
import {
  sidebarItemIconVariants,
  sidebarItemLabelVariants,
  sidebarItemMotionVariants,
  sidebarItemSuffixVariants,
  sidebarItemVariants,
} from './SidebarItem.variants';

const SidebarItem = React.forwardRef<HTMLAnchorElement, SidebarItemProps>(
  (
    {
      asChild = false,
      icon: Icon,
      label,
      suffix,
      suffixOnHover = false,
      nested = false,
      active = false,
      disabled = false,
      className,
      children,
      onClick,
      defaultMotion,
      ...props
    },
    ref,
  ) => {
    const { isCollapsed, motion: inheritedMotion } = useSidebarContext();
    const motion = defaultMotion ?? inheritedMotion;
    const Comp = asChild ? Slot : 'a';

    return (
      <Comp
        ref={ref}
        data-slot="sidebar-item"
        className={cn(
          sidebarItemVariants({ active, collapsed: isCollapsed, nested }),
          sidebarItemMotionVariants({ enabled: motion }),
          className,
        )}
        aria-current={active ? 'page' : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={
          disabled ? (e: React.MouseEvent<HTMLAnchorElement>) => e.preventDefault() : onClick
        }
        {...props}
      >
        {asChild ? <Slottable>{children}</Slottable> : null}
        {Icon ? <Icon className={sidebarItemIconVariants({ active })} /> : null}
        {/* The label and the suffix stay mounted in both modes: collapsed they fade out and the
            row clips them, so the icon never moves and the link keeps its name from its text. */}
        <span
          data-slot="sidebar-item-label"
          className={sidebarItemLabelVariants({ collapsed: isCollapsed, motion })}
        >
          {label}
        </span>
        {suffix == null ? null : (
          <span
            data-slot="sidebar-item-suffix"
            className={sidebarItemSuffixVariants({
              onHover: suffixOnHover,
              collapsed: isCollapsed,
              motion,
            })}
          >
            {suffix}
          </span>
        )}
      </Comp>
    );
  },
);

SidebarItem.displayName = 'Sidebar.Item';

export { SidebarItem };
