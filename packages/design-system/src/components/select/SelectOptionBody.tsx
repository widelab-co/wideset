import { cn } from 'src/lib/utils';

import { ListItem } from '../list-item/ListItem';
import type { SelectOptionBodyProps } from './Select.types';

export const SelectOptionBody = ({
  ref,
  className,
  children,
  variant,
  disabled,
  shouldDisplayCheckmark = true,
  ...props
}: SelectOptionBodyProps) => (
  <ListItem
    data-slot="select-option-body"
    ref={ref}
    variant={variant}
    disabled={disabled}
    shouldDisplayCheckmark={shouldDisplayCheckmark}
    className={cn('min-h-ws-14 self-stretch', className)}
    {...props}
  >
    {children}
  </ListItem>
);

SelectOptionBody.displayName = 'Select.OptionBody';
