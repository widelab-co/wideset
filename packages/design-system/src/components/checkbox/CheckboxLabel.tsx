import * as Label from '@radix-ui/react-label';
import { cn } from 'src/lib/utils';

import { useCheckboxContext } from './Checkbox.context';
import type { CheckboxLabelProps } from './Checkbox.types';

export const CheckboxLabel = ({
  ref,
  children,
  htmlFor,
  className,
  ...props
}: CheckboxLabelProps) => {
  const { disabled, id } = useCheckboxContext();

  return (
    <Label.Root
      ref={ref}
      htmlFor={htmlFor || id}
      className={cn(
        'typography-label-sm text-ws-static-base cursor-pointer',
        disabled && 'text-ws-static-subtle pointer-events-none',
        className,
      )}
      data-slot="checkbox-label"
      {...props}
    >
      {children}
    </Label.Root>
  );
};

CheckboxLabel.displayName = 'Checkbox.Label';
