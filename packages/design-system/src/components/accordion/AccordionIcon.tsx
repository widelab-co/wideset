import { cn } from 'src/lib/utils';

import type { AccordionIconProps } from './Accordion.types';

const AccordionIcon = ({ className, icon: Icon, ...props }: AccordionIconProps) => (
  <span
    data-slot="accordion-icon"
    aria-hidden="true"
    className="size-ws-11 flex shrink-0 items-center justify-center"
  >
    <Icon
      aria-hidden="true"
      className={cn(
        'text-ws-static-strong radix-disabled:text-ws-static-strong size-ws-9',
        className,
      )}
      {...props}
    />
  </span>
);

AccordionIcon.displayName = 'AccordionIcon';

export { AccordionIcon };
