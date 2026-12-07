import { cva } from 'class-variance-authority';

import { sidebarCollapseMotion } from '../../motion/recipes';

export const sidebarVariants = cva(
  'gap-ws-7 pl-ws-5 py-ws-7 relative flex h-full flex-col overflow-hidden',
  {
    variants: {
      surface: {
        page: 'bg-ws-static-foreground border-ws-static-subtle border-r',
        tinted: 'bg-ws-static-alpha-subtle',
        frame: 'bg-transparent',
      },
      collapsed: {
        true: 'pr-ws-5 w-[3.25rem] items-center',
        false: 'pr-ws-6 w-[16.25rem]',
      },
    },
    compoundVariants: [
      { surface: 'frame', collapsed: false, class: 'pl-ws-10' },
      { surface: 'frame', collapsed: true, class: 'pl-ws-9 w-[3.75rem]' },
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

export const sidebarMotionVariants = cva('', {
  variants: {
    enabled: { true: sidebarCollapseMotion, false: '' },
  },
  defaultVariants: { enabled: true },
});
