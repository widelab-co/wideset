import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';
import { cn } from 'src/lib/utils';
import { hasContent } from 'src/logic/helpers';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { useInvalidPropWarnings, usePartId } from '../gauge/Gauge.hooks';
import { toPercent, validateMax } from '../gauge/Gauge.logic';
import { gaugeRootVariants } from '../gauge/Gauge.variants';
import { MeterContext } from './Meter.context';
import { useHasMounted, useUnnamedWarning } from './Meter.hooks';
import { measuredValue } from './Meter.logic';
import type { MeterContextValue, MeterProps, MeterWithSubComponents } from './Meter.types';
import { MeterDescription } from './MeterDescription';
import { MeterHeader } from './MeterHeader';
import { MeterLabel } from './MeterLabel';
import { MeterTrack } from './MeterTrack';
import { MeterValue } from './MeterValue';

const Meter = React.forwardRef<HTMLDivElement, MeterProps>(
  (
    {
      className,
      value: valueProp,
      max: maxProp,
      status = 'neutral',
      type = 'bar',
      defaultMotion,
      asChild,
      children,
      ...props
    },
    forwardedRef,
  ) => {
    const meterRef = React.useRef<HTMLDivElement>(null);
    const ref = useComposedRefs(forwardedRef, meterRef);
    const motion = useDefaultMotion(defaultMotion);
    const meterId = React.useId();
    const labelId = `${meterId}-label`;
    const descriptionId = `${meterId}-description`;
    const [mountedLabelId, registerLabel] = usePartId();
    const [mountedDescriptionId, registerDescription] = usePartId();
    const hasMounted = useHasMounted();

    useInvalidPropWarnings('Meter', valueProp, maxProp);
    useUnnamedWarning(meterRef);
    const max = validateMax(maxProp);
    const value = measuredValue(valueProp);
    const percent = toPercent(value, max);
    const isOverMax = value > max;

    const context = React.useMemo<MeterContextValue>(
      () => ({
        value,
        max,
        percent,
        status,
        type,
        motion,
        labelId,
        descriptionId,
        registerLabel,
        registerDescription,
      }),
      [
        value,
        max,
        percent,
        status,
        type,
        motion,
        labelId,
        descriptionId,
        registerLabel,
        registerDescription,
      ],
    );

    const partLabelId = hasMounted ? mountedLabelId : labelId;
    const partDescriptionId = hasMounted ? mountedDescriptionId : descriptionId;
    const labelledBy = props['aria-labelledby'] || partLabelId;
    const describedBy =
      [props['aria-describedby'], partDescriptionId].filter(Boolean).join(' ') || undefined;
    const valueText = props['aria-valuetext'] ?? (isOverMax ? `${percent}%` : undefined);

    const semantics = {
      role: 'meter',
      'aria-valuenow': Math.min(value, max),
      'aria-valuemin': 0,
      'aria-valuemax': max,
    } as const;

    const isSlotted =
      Boolean(asChild) && React.isValidElement(children) && children.type !== React.Fragment;
    const Root = isSlotted ? Slot : 'div';
    const content = isSlotted ? (
      React.cloneElement(children as React.ReactElement<Record<string, unknown>>, semantics)
    ) : hasContent(children) ? (
      children
    ) : (
      <MeterTrack />
    );

    return (
      <MeterContext.Provider value={context}>
        <Root
          data-slot="meter"
          data-type={type}
          data-status={status}
          {...props}
          ref={ref}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          aria-valuetext={valueText}
          {...semantics}
          className={cn(gaugeRootVariants({ type }), className)}
        >
          {content}
        </Root>
      </MeterContext.Provider>
    );
  },
) as MeterWithSubComponents;
Meter.displayName = 'Meter';

Meter.Header = MeterHeader;
Meter.Label = MeterLabel;
Meter.Value = MeterValue;
Meter.Track = MeterTrack;
Meter.Description = MeterDescription;

export { Meter };
