import * as React from 'react';
import { cn } from 'src/lib/utils';

import { SwitchContext } from './Switch.context';

export const SwitchDescription = ({
  ref,
  children,
  className,
  id: idProp,
  ...props
}: React.ComponentProps<'div'>) => {
  const context = React.useContext(SwitchContext);
  const id = idProp ?? context?.descriptionId;
  const registerDescription = context?.registerDescription;

  React.useLayoutEffect(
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
};

SwitchDescription.displayName = 'Switch.Description';
