import * as Label from '@radix-ui/react-label';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import React from 'react';
import { useHasMounted } from 'src/hooks/useHasMounted';
import { usePartIds } from 'src/hooks/usePartIds';
import { cn } from 'src/lib/utils';
import { hasContent } from 'src/logic/helpers';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { useFormFieldControl, useFormFieldControlPart } from '../form-field/FormField.context';
import { SwitchContext } from './Switch.context';
import type { SwitchProps, SwitchWithVariants } from './Switch.types';
import {
  switchMotionVariants,
  switchThumbMotionVariants,
  switchThumbVariants,
  switchVariants,
} from './Switch.variants';
import { SwitchDescription } from './SwitchDescription';
import { SwitchLabel } from './SwitchLabel';

const Switch = React.forwardRef<React.ComponentRef<typeof SwitchPrimitive.Root>, SwitchProps>(
  (
    {
      id,
      label,
      labelPosition = 'right',
      size = 'lg',
      className,
      disabled,
      defaultMotion,
      children,
      wrapperClassName,
      'aria-describedby': ariaDescribedBy,
      ...props
    },
    ref,
  ) => {
    const fallbackId = React.useId();
    const motion = useDefaultMotion(defaultMotion);
    const switchId = id || fallbackId;
    const descriptionId = `${switchId}-description`;
    const [registeredDescriptionIds, registerDescription] = usePartIds();
    const hasMounted = useHasMounted();
    const extraDescriptions = registeredDescriptionIds.length > 1;

    React.useEffect(() => {
      if (extraDescriptions) {
        // eslint-disable-next-line no-console
        console.warn('Switch: render one `Switch.Description` per switch; only one is announced.');
      }
    }, [extraDescriptions]);
    const partDescriptionId = hasMounted
      ? registeredDescriptionIds[0]
      : !label && hasContent(children)
        ? descriptionId
        : undefined;
    const describedBy =
      [...new Set([...(ariaDescribedBy?.split(/\s+/) ?? []), partDescriptionId])]
        .filter(Boolean)
        .join(' ') || undefined;
    const controlPart = useFormFieldControlPart();
    const fieldAria = useFormFieldControl({
      'aria-describedby': describedBy,
      'aria-invalid': props['aria-invalid'],
    });

    const containerClassName = cn(
      'gap-ws-7 flex w-fit items-center',
      {
        'flex-row-reverse': labelPosition === 'left',
        'cursor-pointer': !disabled,
        'pointer-events-none': disabled,
      },
      wrapperClassName,
    );

    const switchRoot = (
      <SwitchPrimitive.Root
        ref={ref}
        className={cn(
          switchVariants({ size }),
          switchMotionVariants({ enabled: motion }),
          className,
        )}
        id={switchId}
        disabled={disabled}
        data-slot="switch"
        {...controlPart}
        {...props}
        {...fieldAria}
      >
        <SwitchPrimitive.Thumb
          className={cn(
            switchThumbVariants({ size }),
            switchThumbMotionVariants({ enabled: motion, size }),
          )}
        />
      </SwitchPrimitive.Root>
    );

    return (
      <SwitchContext.Provider
        value={{
          disabled,
          id: switchId,
          descriptionId,
          registerDescription,
        }}
      >
        {label ? (
          <Label.Root htmlFor={switchId} {...controlPart} className={containerClassName}>
            {switchRoot}
            <span
              data-slot="switch-label"
              className={cn(
                'typography-label-sm text-ws-dynamic-secondary-default',
                disabled && 'text-ws-dynamic-secondary-disabled',
              )}
            >
              {label}
            </span>
          </Label.Root>
        ) : (
          <div {...controlPart} className={containerClassName}>
            {switchRoot}
            {children && <div className="gap-ws-3 flex flex-col">{children}</div>}
          </div>
        )}
      </SwitchContext.Provider>
    );
  },
) as SwitchWithVariants;

Switch.displayName = 'Switch';
Switch.Label = SwitchLabel;
Switch.Description = SwitchDescription;

export { Switch, SwitchDescription, SwitchLabel };
