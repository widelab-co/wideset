import { RiAlertFill, RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';
import { hasContent } from 'src/logic/helpers';

import type { HelperTextProps } from './HelperText.types';
import { helperTextIconVariants, helperTextVariants } from './HelperText.variants';

const iconsByState = {
  error: RiErrorWarningFill,
  warning: RiAlertFill,
  success: RiCheckboxCircleFill,
};

export const HelperText = ({
  ref,
  children,
  state,
  showIcon,
  className,
  ...props
}: HelperTextProps) => {
  if (!hasContent(children) && !showIcon) return null;

  const Icon = iconsByState[state as keyof typeof iconsByState];

  return (
    <span
      ref={ref}
      data-slot="helper-text"
      role={state === 'error' ? 'alert' : undefined}
      className={cn(helperTextVariants({ state }), className)}
      {...omitUndefined(props)}
    >
      {showIcon && state && state !== 'default' && (
        <Icon aria-hidden="true" focusable="false" className={helperTextIconVariants({ state })} />
      )}
      {children}
    </span>
  );
};
HelperText.displayName = 'HelperText';
