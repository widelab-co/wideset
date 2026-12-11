import { isFiniteNumber } from 'src/logic/helpers';

import type { GaugeTone } from '../gauge/Gauge.types';
import type { MeterStatus } from './Meter.types';

export const meterTone: Record<MeterStatus, GaugeTone> = {
  neutral: 'neutral',
  success: 'positive',
  warning: 'notice',
  error: 'negative',
};

export const meterHelperTextState = {
  neutral: 'default',
  success: 'success',
  warning: 'warning',
  error: 'error',
} as const satisfies Record<MeterStatus, string>;

export const measuredValue = (value?: number) => (isFiniteNumber(value) ? Math.max(value, 0) : 0);

const hasText = (element: Element | null | undefined) => Boolean(element?.textContent?.trim());

const hasAttributeText = (element: Element, name: string) =>
  Boolean(element.getAttribute(name)?.trim());

export const hasAccessibleName = (meter: HTMLElement) =>
  hasAttributeText(meter, 'aria-label') ||
  (meter.getAttribute('aria-labelledby') ?? '')
    .split(/\s+/)
    .some((id) => id && hasText(meter.ownerDocument.getElementById(id))) ||
  hasAttributeText(meter, 'title');

export const joinIdRefs = (...refs: Array<string | undefined>) =>
  [...new Set(refs.join(' ').split(/\s+/).filter(Boolean))].join(' ') || undefined;

export const warnUnnamed = () => {
  console.warn(
    'Meter has no accessible name. Compose `Meter.Label` or set `aria-label` / `aria-labelledby`.',
  );
};
