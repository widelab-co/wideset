import { Slot, Slottable } from '@radix-ui/react-slot';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { ButtonContext } from './Button.context';
import { ButtonIcon } from './ButtonIcon';
import type { IconButtonProps } from './IconButton.types';
import { iconButtonMotionVariants, iconButtonVariants } from './IconButton.variants';

const IconButton = ({
  ref,
  className,
  children,
  iconClassName,
  type = 'button' as const,
  preset,
  variant,
  size,
  asChild = false,
  defaultMotion,
  icon,
  ...props
}: IconButtonProps) => {
  const Comp = asChild ? Slot : 'button';
  const motion = useDefaultMotion(defaultMotion);

  return (
    <ButtonContext value={{ size, preset }}>
      <Comp
        className={cn(
          iconButtonVariants({ preset, size, variant }),
          iconButtonMotionVariants({ enabled: motion }),
          className,
        )}
        ref={ref}
        type={asChild ? undefined : type}
        data-slot="icon-button"
        {...props}
      >
        {children ? <Slottable>{children}</Slottable> : null}
        <ButtonIcon icon={icon} className={iconClassName} />
      </Comp>
    </ButtonContext>
  );
};

IconButton.displayName = 'IconButton';

export { IconButton };
