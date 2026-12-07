import * as React from 'react';
import { cn } from 'src/lib/utils';

import {
  gaugeFillMotionVariants,
  gaugeFillVariants,
  gaugeTrackVariants,
} from '../gauge/Gauge.variants';
import { GaugeRing } from '../gauge/GaugeRing';
import { useMeterContext } from './Meter.context';
import { meterTone } from './Meter.logic';
import type { MeterTrackProps } from './Meter.types';

const MeterTrack = React.forwardRef<HTMLDivElement, MeterTrackProps>(
  ({ className, ...props }, ref) => {
    const { type, status, percent, motion } = useMeterContext();
    const fill = Math.min(percent, 100);
    const tone = meterTone[status];

    return (
      <div
        ref={ref}
        data-slot="meter-track"
        className={cn(gaugeTrackVariants({ type }), className)}
        {...props}
      >
        {type === 'bar' ? (
          <div
            className={cn(
              gaugeFillVariants({ tone }),
              gaugeFillMotionVariants({ enabled: motion }),
            )}
            style={{ transform: `translateX(-${100 - fill}%)` }}
          />
        ) : (
          <GaugeRing filledPercent={fill} tone={tone} motion={motion} />
        )}
      </div>
    );
  },
);
MeterTrack.displayName = 'Meter.Track';

export { MeterTrack };
