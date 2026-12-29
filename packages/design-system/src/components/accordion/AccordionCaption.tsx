import type React from 'react';
import { cn } from 'src/lib/utils';

const AccordionCaption = ({ ref, className, children, ...props }: React.ComponentProps<'div'>) => (
  <div
    ref={ref}
    className={cn('typography-caption-md text-ws-static-subtle', className)}
    data-slot="accordion-caption"
    {...props}
  >
    {children}
  </div>
);

AccordionCaption.displayName = 'AccordionCaption';

export { AccordionCaption };
