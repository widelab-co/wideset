import { Slot } from '@radix-ui/react-slot';
import React from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { ButtonContext } from './Button.context';
import type { ButtonWithSubComponents } from './Button.types';
import { buttonLabelInsetVariants, buttonMotionVariants, buttonVariants } from './Button.variants';
import { ButtonIcon } from './ButtonIcon';
import { ButtonTruncatedText } from './ButtonTruncatedText';

const Button = React.forwardRef(
  (
    {
      className,
      type = 'button' as const,
      preset,
      variant,
      size,
      asChild = false,
      defaultMotion,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    const motion = useDefaultMotion(defaultMotion);

    return (
      <ButtonContext.Provider value={{ size, preset }}>
        <Comp
          className={cn(
            buttonVariants({ preset, size, variant }),
            !asChild && buttonLabelInsetVariants({ size }),
            buttonMotionVariants({ enabled: motion }),
            className,
          )}
          ref={ref}
          type={asChild ? undefined : type}
          data-slot="button"
          {...props}
        >
          {children}
        </Comp>
      </ButtonContext.Provider>
    );
  },
) as ButtonWithSubComponents;

Button.displayName = 'Button';
Button.Icon = ButtonIcon;
Button.TruncatedText = ButtonTruncatedText;

export { Button };
