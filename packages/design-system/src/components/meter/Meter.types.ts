import type { VariantProps } from 'class-variance-authority';
import type * as React from 'react';

import type { MotionProps } from '../../motion/Motion.types';
import type { gaugeRootVariants } from '../gauge/Gauge.variants';
import type { MeterDescription } from './MeterDescription';
import type { MeterHeader } from './MeterHeader';
import type { MeterLabel } from './MeterLabel';
import type { MeterTrack } from './MeterTrack';
import type { MeterValue } from './MeterValue';

export type MeterStatus = 'neutral' | 'success' | 'warning' | 'error';
export type MeterType = NonNullable<VariantProps<typeof gaugeRootVariants>['type']>;

/** Shows a measured amount against a limit or a goal, as a bar or a ring. */
export type MeterProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> &
  MotionProps & {
    /**
     * The measured amount. The fill and `aria-valuenow` stop at `max`; `Meter.Value` and the
     * default `aria-valuetext` show the real amount above it. A negative or missing value
     * renders `0`; `NaN` and `Infinity` render `0` and warn in the console.
     */
    value?: number;
    /**
     * The limit or goal the value is measured against, a finite number above `0`. Defaults to
     * `100`; an invalid `max` falls back to it and warns in the console.
     */
    max?: number;
    /**
     * How the application judges the value, by its own thresholds: `neutral` for a normal
     * reading, `warning` near a limit, `error` over it, `success` once a goal is reached. Sets the
     * colour of the fill and the description, and the description's icon.
     */
    status?: MeterStatus;
    /** Shape of the meter: a full-width bar or a compact ring. */
    type?: MeterType;
    /**
     * The parts to render: `Meter.Header`, `.Label`, `.Value`, `.Track`, `.Description`.
     * Without children both types render only their track: the bar, or the ring.
     */
    children?: React.ReactNode;
  };

export type MeterContextValue = {
  /** The value, at least `0`; it can be above `max`. */
  value: number;
  max: number;
  /** `value / max` as a rounded percentage; it can be above `100`. */
  percent: number;
  status: MeterStatus;
  type: MeterType;
  motion: boolean;
  /** The id a Label with content takes unless it has its own; the root points at it from the first render. */
  labelId: string;
  /** The id a Description with content takes unless it has its own. */
  descriptionId: string;
  /** Records the id of a mounted Label; returns the cleanup that clears it. */
  registerLabel: (id: string) => () => void;
  /** Records the id of a mounted Description; returns the cleanup that clears it. */
  registerDescription: (id: string) => () => void;
};

export type MeterWithSubComponents = React.ForwardRefExoticComponent<
  MeterProps & React.RefAttributes<HTMLDivElement>
> & {
  Header: typeof MeterHeader;
  Label: typeof MeterLabel;
  Value: typeof MeterValue;
  Track: typeof MeterTrack;
  Description: typeof MeterDescription;
};

/** The row above the bar holding `Meter.Label` and `Meter.Value` (bar type). */
export type MeterHeaderProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * The visible label; it names the meter unless the root has its own `aria-label` or
 * `aria-labelledby`. A label with its own `id` is linked only after hydration; pass the same id as
 * the root's `aria-labelledby` to link it in the server HTML too.
 */
export type MeterLabelProps = React.LabelHTMLAttributes<HTMLLabelElement> & {
  /** Label content: plain text or rich content such as formatted text. */
  children?: React.ReactNode;
};

/** The value as text, the percentage by default ("120%" over the limit). */
export type MeterValueProps = React.HTMLAttributes<HTMLSpanElement> & {
  /**
   * Builds the text from the real value, which can be above `max`, and `max`, e.g.
   * `(value, max) => \`${value} of ${max} GB\``. Visual only: screen readers hear the percentage,
   * or the root's `aria-valuetext` when you set it.
   */
  formatValue?: (value: number, max: number) => React.ReactNode;
  /** Fixed content that replaces the computed value; wins over `formatValue`. Visual only. */
  children?: React.ReactNode;
};

/** The bar's track and fill, or the ring for the circle type, coloured by the root `status`. */
export type MeterTrackProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Helper text below the bar, coloured by the root `status`, with an icon on warning, success and
 * error; it describes the meter. Text only: a screen reader may not reach a link or a button
 * inside a meter, so place it next to the meter. A description with its own `id` is linked only
 * after hydration; pass the same id as the root's `aria-describedby` to link it in the server HTML
 * too.
 */
export type MeterDescriptionProps = React.HTMLAttributes<HTMLSpanElement>;
