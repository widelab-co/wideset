import * as React from 'react';

export const isBrowser = () => typeof window !== 'undefined';

/** A number that is not `NaN`, `Infinity` or `-Infinity`. */
export const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/** `value` limited to `min…max`. Same arguments as the proposed `Math.clamp`. */
export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/**
 * Whether `node` holds anything to render: `null`, `undefined`, booleans and empty strings do
 * not count, also inside arrays; `0` does. Only the node is read, so a component that renders
 * nothing still counts.
 */
export const hasContent = (node: React.ReactNode) =>
  React.Children.toArray(node).some((child) => child !== '');
