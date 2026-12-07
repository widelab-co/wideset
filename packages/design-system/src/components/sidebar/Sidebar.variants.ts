import { cva } from 'class-variance-authority';
import { cn } from 'src/lib/utils';

import { sidebarCollapseMotion, sidebarItemFadeMotion } from '../../motion/recipes';

export const sidebarVariants = cva(
  'group/sidebar gap-ws-7 pl-ws-5 py-ws-7 relative flex h-full flex-col overflow-hidden',
  {
    variants: {
      surface: {
        page: 'bg-ws-static-foreground border-ws-static-subtle border-r',
        tinted: 'bg-ws-static-alpha-subtle',
        frame: 'bg-transparent',
      },
      collapsed: {
        true: 'pr-ws-5 w-[3.25rem]',
        // pr-ws-6 holds a scrollable group's bar, so every part ends on the same right edge.
        false: 'pr-ws-6 w-[16.25rem]',
      },
    },
    compoundVariants: [
      // Beside an inset page the nav is centred: left padding = right padding + the page's margin.
      { surface: 'frame', collapsed: false, class: 'pl-ws-10' },
      { surface: 'frame', collapsed: true, class: 'pl-ws-10 pr-ws-6 w-[4rem]' },
    ],
    defaultVariants: { collapsed: false, surface: 'page' },
  },
);

/** The sidebar surface each AppShell direction asks for. */
export const sidebarSurfaceByDirection = {
  flat: 'page',
  frame: 'tinted',
  inset: 'frame',
  canvas: 'frame',
} as const;

/** A group's action, on its title row's right edge: in line with the item suffixes. */
export const sidebarGroupActionVariants = cva('flex items-center self-end', {
  variants: {
    // The rail has room for the title's first letters only: the action leaves the row's width
    // and the tab order, and fades like an item's label.
    collapsed: { true: 'invisible w-0 overflow-hidden opacity-0', false: 'mr-ws-3' },
    motion: {
      true: cn(sidebarItemFadeMotion, 'transition-[opacity,visibility]'),
      false: '',
    },
  },
  defaultVariants: { collapsed: false, motion: true },
});

export const sidebarMotionVariants = cva('', {
  variants: {
    enabled: { true: sidebarCollapseMotion, false: '' },
  },
  defaultVariants: { enabled: true },
});
