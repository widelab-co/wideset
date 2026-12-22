import { Slot } from '@radix-ui/react-slot';
import type { RemixiconComponentType } from '@remixicon/react';
import {
  forwardRef,
  type ForwardRefExoticComponent,
  isValidElement,
  type ReactNode,
  type RefAttributes,
  type SVGAttributes,
} from 'react';
import { cn } from 'src/lib/utils';

import type { IconProps } from './Icon.types';

const SvgSlot = Slot as ForwardRefExoticComponent<
  SVGAttributes<SVGSVGElement> & RefAttributes<SVGSVGElement>
>;

const REACT_LAZY = Symbol.for('react.lazy');

const isServerLazyElement = (value: unknown): value is ReactNode =>
  typeof value === 'object' &&
  value !== null &&
  (value as { $$typeof?: symbol }).$$typeof === REACT_LAZY;

const Icon = forwardRef<SVGSVGElement, IconProps>(({ icon, className, ...props }, ref) => {
  if (isServerLazyElement(icon)) {
    return (
      <SvgSlot ref={ref} className={className} {...props}>
        {icon}
      </SvgSlot>
    );
  }

  if (isValidElement<{ className?: string }>(icon)) {
    return (
      <SvgSlot ref={ref} className={cn(className, icon.props.className)} {...props}>
        {icon}
      </SvgSlot>
    );
  }

  const Component = icon as RemixiconComponentType;
  return <Component ref={ref} className={className} {...props} />;
});

Icon.displayName = 'Icon';

export { Icon };
