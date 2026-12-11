import { clamp, isFiniteNumber } from 'src/logic/helpers';

const DEFAULT_MAX = 100;

const isValidMax = (max?: number): max is number => isFiniteNumber(max) && max > 0;

export const validateMax = (max?: number) => (isValidMax(max) ? max : DEFAULT_MAX);

export const validateValue = (value: number | undefined, max: number) =>
  isFiniteNumber(value) ? clamp(value, 0, max) : 0;

export const toPercent = (value: number, max: number) => Math.round((value / max) * 100);

export const warnInvalidMax = (component: string, max?: number) => {
  if (max !== undefined && !isValidMax(max)) {
    console.warn(`${component} \`max\` must be a number greater than 0. Received ${max}.`);
  }
};

export const warnInvalidValue = (component: string, value?: number) => {
  if (value !== undefined && !isFiniteNumber(value)) {
    console.warn(`${component} \`value\` must be a finite number. Received ${value}.`);
  }
};
