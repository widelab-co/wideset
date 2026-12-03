import type { VariantProps } from 'class-variance-authority';

import type { gaugeFillVariants, gaugeRootVariants } from './Gauge.variants';

export type GaugeType = NonNullable<VariantProps<typeof gaugeRootVariants>['type']>;

export type GaugeTone = NonNullable<VariantProps<typeof gaugeFillVariants>['tone']>;

export type GaugeRingProps = {
  /** Share of the ring to fill, `0..100`. */
  percent: number;
  tone: GaugeTone;
  motion: boolean;
};
