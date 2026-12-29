import { cn } from 'src/lib/utils';

import { ScrollArea } from '../scroll-area/ScrollArea';
import type { PopupContentProps } from './Popup.types';

const PopupContent = ({
  ref,
  className,
  contentClassName,
  children,
  ...props
}: PopupContentProps) => (
  <ScrollArea className={cn('grow', className)}>
    <div
      ref={ref}
      data-slot="popup-content"
      className={cn('p-ws-11 min-h-full', contentClassName)}
      {...props}
    >
      {children}
    </div>
  </ScrollArea>
);
PopupContent.displayName = 'Popup.Content';

export { PopupContent };
