import type React from 'react';
import { cn } from 'src/lib/utils';

const AccordionTitle = ({ ref, className, children, ...props }: React.ComponentProps<'div'>) => (
  <div
    ref={ref}
    data-slot="accordion-title"
    className={cn('typography-label-strong-sm', className)}
    {...props}
  >
    {children}
  </div>
);

AccordionTitle.displayName = 'AccordionTitle';

export { AccordionTitle };
