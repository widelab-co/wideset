import { Slot } from '@radix-ui/react-slot';
import React from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { ButtonContext } from './Button.context';
import type { ButtonWithSubComponents } from './Button.types';
import { buttonMotionVariants, buttonVariants } from './Button.variants';
import { ButtonIcon } from './ButtonIcon';
import { ButtonTruncatedText } from './ButtonTruncatedText';

/**
 * Match Figma's 2px horizontal label inset while keeping icons flush.
 * Slotted buttons leave label layout to the child.
 */
const withLabelInset = (children: React.ReactNode): React.ReactNode => {
  const content: React.ReactNode[] = [];
  let label: string | undefined;

  const appendLabel = () => {
    if (label === undefined) return;

    content.push(
      <span key={`label-${content.length}`} className="px-ws-2">
        {label}
      </span>,
    );
    label = undefined;
  };

  for (const child of React.Children.toArray(children)) {
    if (typeof child === 'string' || typeof child === 'number') {
      label = (label ?? '') + child;
    } else {
      appendLabel();
      content.push(child);
    }
  }

  appendLabel();
  return content;
};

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
            buttonMotionVariants({ enabled: motion }),
            className,
          )}
          ref={ref}
          type={asChild ? undefined : type}
          data-slot="button"
          {...props}
        >
          {asChild ? children : withLabelInset(children)}
        </Comp>
      </ButtonContext.Provider>
    );
  },
) as ButtonWithSubComponents;

Button.displayName = 'Button';
Button.Icon = ButtonIcon;
Button.TruncatedText = ButtonTruncatedText;

export { Button };
