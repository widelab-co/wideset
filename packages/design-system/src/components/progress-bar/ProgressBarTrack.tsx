import * as ProgressPrimitive from '@radix-ui/react-progress';
import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import * as React from 'react';
import { cn } from 'src/lib/utils';

import {
  gaugeFillMotionVariants,
  gaugeFillVariants,
  gaugeTrackVariants,
} from '../gauge/Gauge.variants';
import { GaugeRing } from '../gauge/GaugeRing';
import { useProgressBarContext } from './ProgressBar.context';
import { progressBarTone } from './ProgressBar.logic';
import type { ProgressBarTrackProps } from './ProgressBar.types';
import { progressBarCircleIconVariants } from './ProgressBar.variants';

const ProgressBarTrack = React.forwardRef<HTMLDivElement, ProgressBarTrackProps>(
  ({ className, ...props }, ref) => {
    const { type, status, percent, motion } = useProgressBarContext();

    return (
      <div
        ref={ref}
        data-slot="progress-bar-track"
        className={cn(gaugeTrackVariants({ type }), className)}
        {...props}
      >
        {type === 'bar' && (
          <ProgressPrimitive.Indicator
            className={cn(
              gaugeFillVariants({ tone: progressBarTone[status] }),
              gaugeFillMotionVariants({ enabled: motion }),
            )}
            style={{ transform: `translateX(-${100 - percent}%)` }}
          />
        )}
        {type === 'circle' && status === 'default' && (
          <GaugeRing filledPercent={percent} tone="primary" motion={motion} />
        )}
        {type === 'circle' && status === 'success' && (
          <RiCheckboxCircleFill
            aria-hidden="true"
            focusable="false"
            className={progressBarCircleIconVariants({ status: 'success' })}
          />
        )}
        {type === 'circle' && status === 'error' && (
          <RiErrorWarningFill
            aria-hidden="true"
            focusable="false"
            className={progressBarCircleIconVariants({ status: 'error' })}
          />
        )}
      </div>
    );
  },
);
ProgressBarTrack.displayName = 'ProgressBar.Track';

export { ProgressBarTrack };
