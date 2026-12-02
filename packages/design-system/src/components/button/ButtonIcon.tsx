import { forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import { useButtonContext } from './Button.context';
import type { ButtonIconProps } from './Button.types';
import { buttonIconVariants } from './ButtonIcon.variants';

const ButtonIcon = forwardRef<SVGSVGElement, ButtonIconProps>(
  ({ icon: Icon, className, ...props }, ref) => {
    const { size } = useButtonContext();

    return (
      <Icon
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
