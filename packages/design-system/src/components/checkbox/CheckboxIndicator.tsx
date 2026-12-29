import { RiCheckLine } from '@remixicon/react';
import { forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import type { CheckboxIndicatorProps } from './Checkbox.types';
import {
  checkboxCheckedIndicatorVariants,
  checkboxIndeterminateIndicatorVariants,
  checkboxIndicatorCheckDisabledVariants,
  checkboxIndicatorDashDisabledVariants,
  checkboxIndicatorDisabledVariants,
  checkboxIndicatorMotionVariants,
  checkboxMotionVariants,
  checkboxVariants,
} from './Checkbox.variants';

/**
 * A checkbox's look without the control, for a row that is itself the checkbox: a menu checkbox
 * item or a multi-select option. A real `Checkbox` there would nest one control inside another.
 * It is `aria-hidden` because the row announces its own checked state.
 */
export const CheckboxIndicator = forwardRef<HTMLSpanElement, CheckboxIndicatorProps>(
  ({ checked = false, disabled, size, variant, defaultMotion, className, ...props }, ref) => {
    const motion = useDefaultMotion(defaultMotion);
    const state = checked === 'indeterminate' ? 'indeterminate' : checked ? 'checked' : 'unchecked';

    return (
      <span
        ref={ref}
        aria-hidden="true"
        data-slot="checkbox-indicator"
        data-state={state}
        data-disabled={disabled ? '' : undefined}
        className={cn(
          checkboxVariants({ size, variant }),
          checkboxIndicatorDisabledVariants({ variant }),
          checkboxMotionVariants({ enabled: motion }),
          'pointer-events-none shrink-0',
          className,
        )}
        {...props}
      >
        {state !== 'unchecked' && (
          <span
            className={cn(
              'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
              checkboxIndicatorMotionVariants({ enabled: motion }),
            )}
          >
            <RiCheckLine
              aria-hidden="true"
              focusable="false"
              className={cn(
                checkboxCheckedIndicatorVariants({ variant }),
                checkboxIndicatorCheckDisabledVariants({ variant }),
              )}
            />
            <span
              className={cn(
                'block',
                checkboxIndeterminateIndicatorVariants({ size, variant }),
                checkboxIndicatorDashDisabledVariants({ variant }),
              )}
            />
          </span>
        )}
      </span>
    );
  },
);

CheckboxIndicator.displayName = 'CheckboxIndicator';
