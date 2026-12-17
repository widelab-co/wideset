import { Slot } from '@radix-ui/react-slot';
import type { RemixiconComponentType } from '@remixicon/react';
import { type ComponentProps, type FC, isValidElement } from 'react';
import { cn } from 'src/lib/utils';

import type { IconSource } from '../../types/icon.types';
import type { IconProps } from './Icon.types';

const SvgSlot = Slot as FC<ComponentProps<'svg'>>;

type LazyReference = { _payload: unknown; _init: (payload: unknown) => IconSource };

const isLazy = (icon: unknown): icon is LazyReference =>
  typeof icon === 'object' &&
  icon !== null &&
  (icon as { $$typeof?: symbol }).$$typeof === Symbol.for('react.lazy');

const Icon = ({ ref, icon, className, ...props }: IconProps) => {
  const source = isLazy(icon) ? icon._init(icon._payload) : icon;

  if (isValidElement<{ className?: string }>(source)) {
    return (
      <SvgSlot ref={ref} className={cn(className, source.props.className)} {...props}>
        {source}
      </SvgSlot>
    );
  }

  const Component = source as RemixiconComponentType;
  return <Component ref={ref} className={className} {...props} />;
};

Icon.displayName = 'Icon';

export { Icon };
