import { cva } from 'class-variance-authority';

import { fillTravelMotion } from '../../motion/recipes';

export const gaugeRootVariants = cva('gap-ws-5', {
  variants: {
    type: {
      bar: 'flex w-full flex-col',
      circle: 'inline-flex items-center',
    },
  },
  defaultVariants: {
    type: 'bar',
  },
});

export const gaugeTrackVariants = cva('', {
  variants: {
    type: {
      bar: 'h-ws-3 relative w-full overflow-hidden rounded-full bg-(--ws-dynamic-stroke-secondary-default)',
      circle: 'inline-flex shrink-0',
    },
  },
  defaultVariants: {
    type: 'bar',
  },
});

export const gaugeFillVariants = cva('size-full flex-1 rounded-full', {
  variants: {
    tone: {
      primary: 'bg-ws-dynamic-primary-default',
      neutral: 'bg-ws-semantic-inverse-neutral',
      positive: 'bg-(--ws-semantic-stroke-positive)',
      notice: 'bg-(--ws-semantic-stroke-notice)',
      negative: 'bg-(--ws-semantic-stroke-negative)',
    },
  },
  defaultVariants: {
    tone: 'primary',
  },
});

export const gaugeArcVariants = cva('fill-none', {
  variants: {
    tone: {
      primary: 'stroke-(--background-color-ws-dynamic-primary-default)',
      neutral: 'stroke-(--ws-semantic-fill-inverse-neutral)',
      positive: 'stroke-(--ws-semantic-stroke-positive)',
      notice: 'stroke-(--ws-semantic-stroke-notice)',
      negative: 'stroke-(--ws-semantic-stroke-negative)',
    },
  },
  defaultVariants: {
    tone: 'primary',
  },
});

export const gaugeFillMotionVariants = cva('', {
  variants: {
    enabled: { true: fillTravelMotion, false: '' },
  },
  defaultVariants: { enabled: true },
});

export const gaugeArcMotionVariants = cva('', {
  variants: {
    enabled: { true: 'transition-[stroke-dashoffset] ease-linear', false: '' },
  },
  defaultVariants: { enabled: true },
});
