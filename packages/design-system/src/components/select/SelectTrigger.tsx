import { useComposedRefs } from '@radix-ui/react-compose-refs';
import * as SelectPrimitive from '@radix-ui/react-select';
import { RiArrowDownSLine } from '@remixicon/react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { useFormFieldControl } from '../form-field/FormField.context';
import { useSelectContext } from './Select.context';
import type { SelectTriggerProps } from './Select.types';
import {
  selectTriggerIconVariants,
  selectTriggerMotionVariants,
  selectTriggerVariants,
} from './Select.variants';

export const SelectTrigger = ({ ref, ...ownProps }: SelectTriggerProps) => {
  const { motion: selectMotion, triggerProps: rootProps } = useSelectContext();
  const composedRef = useComposedRefs(rootProps?.ref, ref);
  const {
    className,
    children,
    size,
    preset,
    variant = 'primary',
    hideArrow,
    placeholder,
    shouldUsePrimitive = true,
    defaultMotion,
    'aria-label': ariaLabel,
    ...props
  } = {
    ...rootProps,
    ...ownProps,
    className: cn(rootProps?.className, ownProps.className),
    ref: composedRef,
  };
  const motion = useDefaultMotion(defaultMotion ?? selectMotion);
  const fieldAria = useFormFieldControl(props);
  const triggerClassName = cn(
    selectTriggerVariants({ size, preset, variant }),
    selectTriggerMotionVariants({ enabled: motion }),
    className,
  );

  const icon = (
    <RiArrowDownSLine
      aria-hidden="true"
      focusable="false"
      className={cn(selectTriggerIconVariants({ size, preset }))}
      data-disabled={props.disabled}
    />
  );

  if (!shouldUsePrimitive) {
    return (
      <button
        data-slot="select-trigger"
        aria-label={ariaLabel}
        className={triggerClassName}
        data-disabled={props.disabled}
        data-placeholder={!children && placeholder ? '' : undefined}
        {...props}
        {...fieldAria}
      >
        {children || placeholder}
        {!hideArrow && icon}
      </button>
    );
  }

  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      aria-label={ariaLabel}
      className={triggerClassName}
      data-disabled={props.disabled}
      data-danger={variant === 'danger'}
      {...props}
      {...fieldAria}
    >
      {children || (placeholder && <SelectPrimitive.Value placeholder={placeholder} />)}
      {!hideArrow && <SelectPrimitive.Icon asChild>{icon}</SelectPrimitive.Icon>}
    </SelectPrimitive.Trigger>
  );
};

SelectTrigger.displayName = 'Select.Trigger';
