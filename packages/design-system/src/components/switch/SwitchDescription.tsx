import * as React from 'react';
import { useIsomorphicLayoutEffect } from 'src/hooks/useIsomorphicLayoutEffect';
import { cn } from 'src/lib/utils';

import { SwitchContext } from './Switch.context';

export const SwitchDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ children, className, id: idProp, ...props }, ref) => {
  const context = React.useContext(SwitchContext);
  const id = idProp ?? context?.descriptionId;
  const registerDescription = context?.registerDescription;

  useIsomorphicLayoutEffect(
    () => (id ? registerDescription?.(id) : undefined),
    [id, registerDescription],
  );

  return (
    <div
      ref={ref}
      id={id}
      data-slot="switch-description"
      className={cn('text-ws-static-subtle typography-body-sm', className)}
      {...props}
    >
      {children}
    </div>
  );
});

SwitchDescription.displayName = 'Switch.Description';
