import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { Icon } from '../icon/Icon';
import type { AccordionIconProps } from './Accordion.types';

const AccordionIcon = ({ className, icon, ...props }: AccordionIconProps) => (
  <span
    data-slot="accordion-icon"
    aria-hidden="true"
    className="size-ws-11 flex shrink-0 items-center justify-center"
  >
    <Icon
      icon={icon}
      aria-hidden="true"
      className={cn(
        'text-ws-static-strong radix-disabled:text-ws-static-strong size-ws-9',
        className,
      )}
      {...omitUndefined(props)}
    />
  </span>
);

AccordionIcon.displayName = 'AccordionIcon';

export { AccordionIcon };
