import * as React from 'react';
import { cn } from 'src/lib/utils';

import { useRadioButtonContext } from './RadioButton.context';

export const RadioButtonDescription = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ children, className, id, onClick, ...props }, ref) => {
  const { disabled, id: radioId, registerDescription } = useRadioButtonContext();
  const fallbackId = React.useId();
  const descriptionId = id ?? `${fallbackId}-description`;

  React.useEffect(() => registerDescription?.(descriptionId), [descriptionId, registerDescription]);

  const handleClick = (event: React.MouseEvent<HTMLSpanElement>) => {
    onClick?.(event);

    if (event.defaultPrevented || disabled || !radioId) return;

    document.getElementById(radioId)?.click();
  };

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <span
      ref={ref}
      id={descriptionId}
      className={cn(
        'text-ws-static-subtle typography-body-sm cursor-pointer',
        disabled && 'pointer-events-none',
        className,
      )}
      onClick={handleClick}
      data-slot="radio-button-description"
      {...props}
    >
      {children}
    </span>
  );
});

RadioButtonDescription.displayName = 'RadioButton.Description';
