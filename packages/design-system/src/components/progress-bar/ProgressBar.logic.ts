import type { GaugeTone } from '../gauge/Gauge.types';
import type { ProgressBarStatus } from './ProgressBar.types';

// Radix's default `aria-valuetext` repeats the percentage, which screen readers then announce twice.
export const omitValueText = (() => undefined) as unknown as (value: number, max: number) => string;

export const progressBarTone: Record<ProgressBarStatus, GaugeTone> = {
  default: 'primary',
  success: 'positive',
  error: 'negative',
};
