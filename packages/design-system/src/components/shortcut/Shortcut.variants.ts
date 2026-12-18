import { cva } from 'class-variance-authority';
import { cn } from 'src/lib/utils';

export const shortcutVariants = cva(
  cn(
    'inline-flex items-center whitespace-nowrap',
    'typography-caption-md text-ws-static-subtle font-[family-name:inherit]',
  ),
  {
    variants: {
      emphasis: {
        strong:
          'h-ws-12 px-ws-4 py-ws-2 rounded-ws-control-md inset-ring inset-ring-(--ws-static-stroke-base)',
        weak: 'h-ws-11',
      },
      variant: {
        default: '',
        inverse: 'text-ws-static-inverse-subtle',
      },
    },
    compoundVariants: [
      {
        emphasis: 'strong',
        variant: 'inverse',
        className: 'inset-ring-(--ws-static-stroke-inverse-base)',
      },
    ],
    defaultVariants: {
      emphasis: 'strong',
      variant: 'default',
    },
  },
);

export const shortcutKeyVariants = cva(
  'flex items-center justify-center font-[family-name:inherit]',
  {
    variants: {
      symbol: {
        command: 'min-w-ws-9',
        shift: 'min-w-ws-9',
        option: 'min-w-ws-9',
        control: 'min-w-ws-8',
        enter: 'min-w-ws-9',
        arrow: 'min-w-ws-9',
        letter: 'min-w-ws-8',
      },
    },
    defaultVariants: {
      symbol: 'letter',
    },
  },
);
