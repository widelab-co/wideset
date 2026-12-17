import { cn } from 'src/lib/utils';

import type { SelectOptionContentProps } from './Select.types';

export const SelectOptionContent = ({
  ref,
  children,
  className,
  ...props
}: SelectOptionContentProps) => (
  <div
    data-slot="select-option-content"
    ref={ref}
    className={cn('gap-ws-5 flex min-w-0 flex-1 flex-row items-center overflow-hidden', className)}
    {...props}
  >
    {children}
  </div>
);

SelectOptionContent.displayName = 'SelectOptionContent';
