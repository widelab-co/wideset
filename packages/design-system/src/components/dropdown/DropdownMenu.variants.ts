import { cva } from 'class-variance-authority';
import { cn } from 'src/lib/utils';

import { menuFadeMotion } from '../../motion/recipes';

export const dropdownMenuCollisionPadding = 10;

export const dropdownMenuContentClassName = cn(
  'min-w-ws-28',
  'rounded-ws-container-sm p-ws-3 outline-hidden',
  'bg-ws-static-overlay text-ws-dynamic-secondary-default shadow-ws-medium z-ws-popout',
  'max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto',
);

export const dropdownMenuItemClassName = 'min-h-ws-14 outline-hidden';

export const dropdownMenuCheckboxItemClassName = cn(
  dropdownMenuItemClassName,
  'justify-start select-none',
  'data-[state=checked]:not-aria-disabled:bg-ws-dynamic-secondary-alpha-default',
  'data-[state=checked]:not-aria-disabled:[&:is(:hover,:focus,[data-highlighted]):not(:active)]:bg-ws-dynamic-secondary-alpha-hover',
  'data-[state=checked]:active:not-aria-disabled:bg-ws-dynamic-secondary-alpha-pressed',
);

export const dropdownMenuLabelVariants = cva(
  'typography-label-sm text-ws-dynamic-secondary-default pt-ws-7 pr-ws-5 pb-ws-5 pl-ws-5',
  {
    variants: {
      inset: {
        true: 'pl-ws-8',
      },
    },
  },
);

export const dropdownMenuRadioItemVariants = cva('', {
  variants: {
    defaultRow: {
      true: dropdownMenuItemClassName,
    },
  },
});

export const dropdownMenuSeparatorClassName =
  '-mx-ws-3 grid h-ws-7 content-center border-ws-static-base before:border-t-(length:--border-width-ws-width-sm) before:border-inherit';

export const dropdownMenuSubTriggerVariants = cva('', {
  variants: {
    defaultRow: {
      true: [dropdownMenuItemClassName, 'data-[state=open]:bg-ws-dynamic-secondary-alpha-hover'],
    },
  },
});
export const dropdownMenuSubTriggerSuffixClassName = 'size-ws-12 justify-center';
export const dropdownMenuSubTriggerIconClassName = 'size-ws-9';

export const dropdownMenuTriggerVariants = cva('cursor-pointer', {
  variants: {
    focusOutline: {
      true: 'focus-visible:wds-focus-visible focus-visible:wds-outline',
    },
  },
});

export const dropdownMenuContentMotionVariants = cva('', {
  variants: {
    enabled: { true: menuFadeMotion, false: '' },
  },
  defaultVariants: { enabled: true },
});
