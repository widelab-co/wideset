import type * as RadixScrollArea from '@radix-ui/react-scroll-area';
import type { ComponentProps, ReactNode } from 'react';

export type ScrollAreaProps = Omit<ComponentProps<typeof RadixScrollArea.Root>, 'children'> & {
  children: ReactNode;
  /** Which edges scroll. `both` adds a horizontal scrollbar for content wider than the area. */
  orientation?: 'horizontal' | 'vertical' | 'both';
  indicatorHidden?: boolean;
  /** Called when the viewport scrolls; `event.currentTarget` is the scrolling element. */
  onScroll?: ComponentProps<typeof RadixScrollArea.Viewport>['onScroll'];
};
