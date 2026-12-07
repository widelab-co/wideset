import { cn } from 'src/lib/utils';

import type { GaugeRingProps } from './Gauge.types';
import { gaugeArcMotionVariants, gaugeArcVariants } from './Gauge.variants';

const RING_SIZE = 20;
const RING_STROKE = 2.5;
const RING_RADIUS = RING_SIZE / 2 - RING_STROKE / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const GaugeRing = ({ filledPercent, tone, motion }: GaugeRingProps) => (
  <svg
    width={RING_SIZE}
    height={RING_SIZE}
    viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
    aria-hidden="true"
    focusable="false"
  >
    <circle
      cx={RING_SIZE / 2}
      cy={RING_SIZE / 2}
      r={RING_RADIUS}
      className="fill-none stroke-(--border-color-ws-dynamic-secondary-default)"
      strokeWidth={RING_STROKE}
    />
    <circle
      cx={RING_SIZE / 2}
      cy={RING_SIZE / 2}
      r={RING_RADIUS}
      className={cn(gaugeArcVariants({ tone }), gaugeArcMotionVariants({ enabled: motion }))}
      strokeWidth={RING_STROKE}
      strokeLinecap="round"
      strokeDasharray={RING_CIRCUMFERENCE}
      strokeDashoffset={RING_CIRCUMFERENCE * (1 - filledPercent / 100)}
      transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
    />
  </svg>
);
GaugeRing.displayName = 'GaugeRing';
