import * as PopoverPrimitive from '@radix-ui/react-popover';

import type { PopupTriggerProps } from './Popup.types';

const PopupTrigger = ({ ref, ...props }: PopupTriggerProps) => (
  <PopoverPrimitive.Trigger ref={ref} data-slot="popup-trigger" {...props} />
);
PopupTrigger.displayName = 'Popup.Trigger';

export { PopupTrigger };
