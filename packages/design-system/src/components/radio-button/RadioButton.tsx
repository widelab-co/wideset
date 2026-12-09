import * as Label from '@radix-ui/react-label';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import * as React from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { RadioButtonContext } from './RadioButton.context';
import type { RadioButtonProps, RadioButtonWithSubComponents } from './RadioButton.types';
import {
  radioIndicatorMotionVariants,
  radioIndicatorVariants,
  radioMotionVariants,
  radioVariants,
} from './RadioButton.variants';
import { RadioButtonDescription } from './RadioButtonDescription';
import { RadioButtonGroup } from './RadioButtonGroup';
import { RadioButtonLabel } from './RadioButtonLabel';

const RadioButton = React.forwardRef<
  React.ComponentRef<typeof RadioGroupPrimitive.Item>,
  RadioButtonProps
>(
  (
    {
      className,
      size = 'lg',
      variant = 'primary',
      id,
      label,
      description,
      disabled,
      defaultMotion,
      children,
      'aria-describedby': ariaDescribedBy,
      ...props
    },
    ref,
  ) => {
    const fallbackId = React.useId();
    const motion = useDefaultMotion(defaultMotion);
    const radioId = id || fallbackId;
    const descriptionId = label && description ? `${radioId}-description` : undefined;
    const [composedDescriptionIds, setComposedDescriptionIds] = React.useState<string[]>([]);
    const registerDescription = React.useCallback((id: string) => {
      setComposedDescriptionIds((ids) => [...ids, id]);
      return () =>
        setComposedDescriptionIds((ids) => ids.filter((registered) => registered !== id));
    }, []);
    const descriptionIds = label ? [descriptionId] : composedDescriptionIds;
    const describedBy = [
      ...new Set([...(ariaDescribedBy?.match(/\S+/g) ?? []), ...descriptionIds].filter(Boolean)),
    ].join(' ');

    const radioElement = (
      <RadioGroupPrimitive.Item
        ref={ref}
        id={radioId}
        className={cn(
          radioVariants({ size, variant }),
          radioMotionVariants({ enabled: motion }),
          className,
        )}
        disabled={disabled}
        data-slot="radio-button"
        {...props}
        aria-describedby={describedBy || undefined}
      >
        <RadioGroupPrimitive.Indicator
          className={cn(
            'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
            radioIndicatorMotionVariants({ enabled: motion }),
          )}
        >
          <div className={radioIndicatorVariants({ size, variant })} />
        </RadioGroupPrimitive.Indicator>
      </RadioGroupPrimitive.Item>
    );

    return (
      <RadioButtonContext.Provider
        value={{
          disabled,
          id: radioId,
          registerDescription: label ? undefined : registerDescription,
        }}
      >
        <div className={cn('gap-ws-5 flex w-fit')}>
          {radioElement}
          {label ? (
            <div className="gap-ws-3 flex flex-col">
              <Label.Root
                data-slot="radio-button-label"
                htmlFor={radioId}
                className={cn(
                  'typography-label-sm text-ws-dynamic-secondary-default cursor-pointer',
                  disabled && 'text-ws-static-subtle pointer-events-none',
                )}
              >
                {label}
              </Label.Root>
              {description && (
                <RadioButtonDescription id={descriptionId}>{description}</RadioButtonDescription>
              )}
            </div>
          ) : (
            Boolean(children) && <div className="gap-ws-3 flex flex-col">{children}</div>
          )}
        </div>
      </RadioButtonContext.Provider>
    );
  },
) as RadioButtonWithSubComponents;

RadioButton.displayName = 'RadioButton';
RadioButton.Group = RadioButtonGroup;
RadioButton.Label = RadioButtonLabel;
RadioButton.Description = RadioButtonDescription;

export { RadioButton, RadioButtonDescription, RadioButtonGroup, RadioButtonLabel };
