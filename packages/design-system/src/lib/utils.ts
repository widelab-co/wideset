import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Keep: tw-merge knows only Tailwind's scales; without these it keeps both of a ws-* pair.
const isWs = (value: string) => value.startsWith('ws-');
const isWsFontSize = (value: string) => /^ws-(\d+|[a-z0-9]+-desktop)$/.test(value);
const isWsFontWeight = (value: string) =>
  /^ws-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black|md)$/.test(value);
const isWsFontFamily = (value: string) => /^ws-(sans|heading|body|mono)$/.test(value);

const twMerge = extendTailwindMerge<string>({
  extend: {
    theme: {
      spacing: [isWs],
      radius: [isWs],
      shadow: [isWs],
      'drop-shadow': [isWs],
      text: [isWsFontSize],
      'font-weight': [isWsFontWeight],
      font: [isWsFontFamily],
      tracking: [isWs],
      leading: [isWs],
    },
    classGroups: {
      z: [{ z: [isWs] }],
      // Keep: tw-merge's max-h group lacks `none`, so max-h-none and max-h-ws-* would both apply.
      'max-h': [{ 'max-h': ['none'] }],
    },
    orderSensitiveModifiers: [],
  },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
