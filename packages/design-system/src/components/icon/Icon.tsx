import { Slot } from '@radix-ui/react-slot';
import type { RemixiconComponentType } from '@remixicon/react';
import { type ComponentProps, type FC, isValidElement } from 'react';
import { cn } from 'src/lib/utils';

import type { IconProps } from './Icon.types';

const SvgSlot = Slot as FC<ComponentProps<'svg'>>;

const Icon = ({ ref, icon, className, ...props }: IconProps) => {
  if (isValidElement<{ className?: string }>(icon)) {
    return (
      <SvgSlot ref={ref} className={cn(className, icon.props.className)} {...props}>
        {icon}
      </SvgSlot>
    );
  }

  const Component = icon as RemixiconComponentType;
  return <Component ref={ref} className={className} {...props} />;
};

Icon.displayName = 'Icon';

export { Icon };
