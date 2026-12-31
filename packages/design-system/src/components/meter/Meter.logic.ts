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

const hasAttributeText = (element: Element, name: string) =>
  Boolean(element.getAttribute(name)?.trim());

const namingAttributes = ['aria-label', 'alt', 'title'];
const namingSelector = namingAttributes.map((name) => `[${name}]`).join();

const isNaming = (element: Element) =>
  namingAttributes.some((name) => hasAttributeText(element, name));

const providesName = (element: Element | null) =>
  element !== null &&
  (Boolean(element.textContent?.trim()) ||
    isNaming(element) ||
    [...element.querySelectorAll(namingSelector)].some(isNaming));

const findInSameTree = (element: Element, id: string) => {
  const root = element.getRootNode();
  return 'getElementById' in root ? (root as Document | ShadowRoot).getElementById(id) : null;
};

export const hasAccessibleName = (meter: HTMLElement) =>
  hasAttributeText(meter, 'aria-label') ||
  (meter.getAttribute('aria-labelledby') ?? '')
    .split(/\s+/)
    .some((id) => id && providesName(findInSameTree(meter, id))) ||
  hasAttributeText(meter, 'title');

export const joinIdRefs = (...refs: Array<string | undefined>) =>
  [...new Set(refs.join(' ').split(/\s+/).filter(Boolean))].join(' ') || undefined;

export const warnUnnamed = () => {
  console.warn(
    'Meter has no accessible name. Compose `Meter.Label` or set `aria-label` / `aria-labelledby`.',
  );
};
