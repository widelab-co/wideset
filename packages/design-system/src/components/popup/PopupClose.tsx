import * as PopoverPrimitive from '@radix-ui/react-popover';

import type { PopupCloseProps } from './Popup.types';

const PopupClose = ({ ref, ...props }: PopupCloseProps) => (
  <PopoverPrimitive.Close ref={ref} data-slot="popup-close" {...props} />
);
PopupClose.displayName = 'Popup.Close';

export { PopupClose };
