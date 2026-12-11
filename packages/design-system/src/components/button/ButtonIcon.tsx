import { forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import { Icon } from '../icon/Icon';
import { useButtonContext } from './Button.context';
import type { ButtonIconProps } from './Button.types';
import { buttonIconVariants } from './ButtonIcon.variants';

const ButtonIcon = forwardRef<SVGSVGElement, ButtonIconProps>(
  ({ icon, className, ...props }, ref) => {
    const { size } = useButtonContext();

    return (
      <Icon
        icon={icon}
        ref={ref}
        data-slot="button-icon"
        className={cn(buttonIconVariants({ size }), className)}
        {...props}
        aria-hidden="true"
        focusable="false"
      />
    );
  },
);

ButtonIcon.displayName = 'Button.Icon';

export { ButtonIcon };
