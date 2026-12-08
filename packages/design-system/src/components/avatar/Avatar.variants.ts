import { cva } from 'class-variance-authority';

/**
 * Box styles for every avatar content mode.
 *
 * `--mask-position` / `--mask-radius` place the notch the status dot sits in;
 * `--mask-edge` is its feather width. Keep the `_` around `+` inside the
 * `calc()` — without it the mask is invalid and silently resolves to `none`.
 */
export const avatarVariants = cva(
  'bg-ws-static-alpha-base text-ws-static-base relative box-border inline-flex shrink-0 items-center justify-center object-cover',
  {
    variants: {
      size: {
        xs: 'typography-caption-strong-sm h-ws-11 w-ws-11 [&_svg]:size-ws-7 [--mask-edge:0.5px] [--mask-position:5px] [--mask-radius:4px]',
        sm: 'typography-caption-strong-md h-ws-12 w-ws-12 [&_svg]:size-ws-8 [--mask-edge:0.5px] [--mask-position:5px] [--mask-radius:4px]',
        md: 'typography-label-strong-sm h-ws-14 w-ws-14 [&_svg]:size-ws-9 [--mask-edge:0.5px] [--mask-position:6px] [--mask-radius:6px]',
        lg: 'typography-label-strong-md h-ws-16 w-ws-16 [&_svg]:size-ws-11 [--mask-edge:0.5px] [--mask-position:7px] [--mask-radius:7px]',
        xl: 'typography-label-strong-lg h-ws-18 w-ws-18 [&_svg]:size-ws-12 [--mask-edge:0.5px] [--mask-position:8px] [--mask-radius:8px]',
        '2xl':
          'typography-title-md h-ws-22 w-ws-22 [&_svg]:size-ws-16 [--mask-edge:0.5px] [--mask-position:11px] [--mask-radius:11px]',
      },
      shape: {
        round: 'rounded-full',
        square: '',
      },
      hasStatus: {
        // Keep: a mask clips everything outside the box, the group ring included.
        true: 'mask-[radial-gradient(circle_at_calc(100%-var(--mask-position)-var(--mask-bleed))_calc(100%-var(--mask-position)-var(--mask-bleed)),transparent_var(--mask-radius),black_calc(var(--mask-radius)_+_var(--mask-edge)))] [mask-size:calc(100%_+_2*var(--mask-bleed))_calc(100%_+_2*var(--mask-bleed))] [mask-clip:no-clip] [mask-position:calc(-1*var(--mask-bleed))_calc(-1*var(--mask-bleed))] [mask-repeat:no-repeat] [--mask-bleed:6px] [-webkit-mask-clip:no-clip] [-webkit-mask-image:radial-gradient(circle_at_calc(100%-var(--mask-position)-var(--mask-bleed))_calc(100%-var(--mask-position)-var(--mask-bleed)),transparent_var(--mask-radius),black_calc(var(--mask-radius)_+_var(--mask-edge)))] [-webkit-mask-position:calc(-1*var(--mask-bleed))_calc(-1*var(--mask-bleed))] [-webkit-mask-repeat:no-repeat] [-webkit-mask-size:calc(100%_+_2*var(--mask-bleed))_calc(100%_+_2*var(--mask-bleed))]',
        false: '',
      },
      grouped: {
        true: 'outline-ws-static-container outline-2 outline-solid',
        false: '',
      },
    },
    compoundVariants: [
      { grouped: true, size: ['lg', 'xl', '2xl'], class: 'outline-3' },
      { shape: 'square', size: 'xs', class: 'rounded-ws-control-sm' },
      { shape: 'square', size: 'sm', class: 'rounded-ws-control-md' },
      { shape: 'square', size: 'md', class: 'rounded-ws-control-lg' },
      { shape: 'square', size: 'lg', class: 'rounded-ws-control-lg' },
      { shape: 'square', size: 'xl', class: 'rounded-ws-control-lg' },
      { shape: 'square', size: '2xl', class: 'rounded-ws-container-lg' },
    ],
    defaultVariants: {
      size: 'md',
      shape: 'round',
    },
  },
);

export const groupVariants = cva('is-group group', {
  variants: {
    size: {
      xs: '-space-x-ws-4',
      sm: '-space-x-ws-4',
      md: '-space-x-ws-4',
      lg: '-space-x-ws-4',
      xl: '-space-x-ws-4',
      '2xl': '-space-x-ws-4',
    },
    layout: {
      row: [
        'isolate flex flex-nowrap items-center whitespace-nowrap',
        '[&>:nth-last-child(1)]:z-ws-base [&>:nth-last-child(10)]:z-[calc(var(--ws-z-index-base)+9)] [&>:nth-last-child(11)]:z-[calc(var(--ws-z-index-base)+10)] [&>:nth-last-child(12)]:z-[calc(var(--ws-z-index-base)+11)] [&>:nth-last-child(13)]:z-[calc(var(--ws-z-index-base)+12)] [&>:nth-last-child(14)]:z-[calc(var(--ws-z-index-base)+13)] [&>:nth-last-child(15)]:z-[calc(var(--ws-z-index-base)+14)] [&>:nth-last-child(16)]:z-[calc(var(--ws-z-index-base)+15)] [&>:nth-last-child(17)]:z-[calc(var(--ws-z-index-base)+16)] [&>:nth-last-child(18)]:z-[calc(var(--ws-z-index-base)+17)] [&>:nth-last-child(19)]:z-[calc(var(--ws-z-index-base)+18)] [&>:nth-last-child(2)]:z-[calc(var(--ws-z-index-base)+1)] [&>:nth-last-child(20)]:z-[calc(var(--ws-z-index-base)+19)] [&>:nth-last-child(3)]:z-[calc(var(--ws-z-index-base)+2)] [&>:nth-last-child(4)]:z-[calc(var(--ws-z-index-base)+3)] [&>:nth-last-child(5)]:z-[calc(var(--ws-z-index-base)+4)] [&>:nth-last-child(6)]:z-[calc(var(--ws-z-index-base)+5)] [&>:nth-last-child(7)]:z-[calc(var(--ws-z-index-base)+6)] [&>:nth-last-child(8)]:z-[calc(var(--ws-z-index-base)+7)] [&>:nth-last-child(9)]:z-[calc(var(--ws-z-index-base)+8)]',
      ],
      grid: 'gap-ws-3 flex flex-wrap space-x-0',
    },
  },
  defaultVariants: {
    size: 'md',
    layout: 'row',
  },
});

/**
 * Styles for `Avatar.More`. Self-contained rather than layered on
 * `avatarVariants`: it shares the avatar's box but carries its own fill and a
 * type step one below the avatar's. Keep the box values in sync with
 * `avatarVariants` — a test asserts they match.
 */
export const moreVariants = cva(
  [
    'relative box-border inline-flex shrink-0 items-center justify-center',
    'text-ws-static-base transition-colors',
    'bg-ws-dynamic-secondary-alpha-strong-default',
  ].join(' '),
  {
    variants: {
      size: {
        xs: 'typography-caption-strong-sm h-ws-11 w-ws-11 [&_svg]:size-ws-7',
        sm: 'typography-caption-strong-sm h-ws-12 w-ws-12 [&_svg]:size-ws-8',
        md: 'typography-caption-strong-md h-ws-14 w-ws-14 [&_svg]:size-ws-9',
        lg: 'typography-label-strong-sm h-ws-16 w-ws-16 [&_svg]:size-ws-11',
        xl: 'typography-label-strong-md h-ws-18 w-ws-18 [&_svg]:size-ws-12',
        '2xl': 'typography-label-strong-lg h-ws-22 w-ws-22 [&_svg]:size-ws-16',
      },
      shape: {
        round: 'rounded-full',
        square: '',
      },
    },
    compoundVariants: [
      { shape: 'square', size: 'xs', class: 'rounded-ws-control-sm' },
      { shape: 'square', size: 'sm', class: 'rounded-ws-control-md' },
      { shape: 'square', size: 'md', class: 'rounded-ws-control-lg' },
      { shape: 'square', size: 'lg', class: 'rounded-ws-control-lg' },
      { shape: 'square', size: 'xl', class: 'rounded-ws-control-lg' },
      { shape: 'square', size: '2xl', class: 'rounded-ws-container-lg' },
    ],
    defaultVariants: {
      size: 'md',
      shape: 'round',
    },
  },
);

export const statusVariants = cva('right-ws-2 bottom-ws-2 z-ws-base absolute rounded-full', {
  variants: {
    size: {
      xs: 'size-ws-4',
      sm: 'size-ws-4',
      md: 'size-ws-5',
      lg: 'size-ws-6',
      xl: 'size-ws-7',
      '2xl': 'size-ws-9',
    },
    status: {
      online: 'bg-ws-semantic-inverse-positive',
      offline: 'bg-ws-semantic-inverse-negative',
      unavailable: 'bg-ws-dynamic-primary-disabled',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

/**
 * Styles for the `selected` ring, applied to its own element beside the status
 * dot so the notch can cut the ring without clipping the dot.
 *
 * Keep `mask-clip: no-clip` — the outline sits outside the box, so any other
 * value masks it away entirely. The single tile, `--mask-bleed` larger than the
 * box on each side, covers the ring (2px gap + 2px) without repeating the notch
 * onto its top and left edges. Radii mirror `avatarVariants`; a test asserts
 * they match.
 */
export const selectionRingVariants = cva(
  'outline-ws-dynamic-primary-strong-default pointer-events-none absolute inset-0 outline-2 outline-offset-2 outline-solid',
  {
    variants: {
      shape: {
        round: 'rounded-full',
        square: '',
      },
      size: {
        xs: '[--mask-edge:0.5px] [--mask-position:5px] [--mask-radius:4px]',
        sm: '[--mask-edge:0.5px] [--mask-position:5px] [--mask-radius:4px]',
        md: '[--mask-edge:0.5px] [--mask-position:6px] [--mask-radius:6px]',
        lg: '[--mask-edge:0.5px] [--mask-position:7px] [--mask-radius:7px]',
        xl: '[--mask-edge:0.5px] [--mask-position:8px] [--mask-radius:8px]',
        '2xl': '[--mask-edge:0.5px] [--mask-position:11px] [--mask-radius:11px]',
      },
      hasStatus: {
        true: 'mask-[radial-gradient(circle_at_calc(100%-var(--mask-position)-var(--mask-bleed))_calc(100%-var(--mask-position)-var(--mask-bleed)),transparent_var(--mask-radius),black_calc(var(--mask-radius)_+_var(--mask-edge)))] [mask-size:calc(100%_+_2*var(--mask-bleed))_calc(100%_+_2*var(--mask-bleed))] [mask-clip:no-clip] [mask-position:calc(-1*var(--mask-bleed))_calc(-1*var(--mask-bleed))] [mask-repeat:no-repeat] [--mask-bleed:6px] [-webkit-mask-clip:no-clip] [-webkit-mask-image:radial-gradient(circle_at_calc(100%-var(--mask-position)-var(--mask-bleed))_calc(100%-var(--mask-position)-var(--mask-bleed)),transparent_var(--mask-radius),black_calc(var(--mask-radius)_+_var(--mask-edge)))] [-webkit-mask-position:calc(-1*var(--mask-bleed))_calc(-1*var(--mask-bleed))] [-webkit-mask-repeat:no-repeat] [-webkit-mask-size:calc(100%_+_2*var(--mask-bleed))_calc(100%_+_2*var(--mask-bleed))]',
        false: '',
      },
    },
    compoundVariants: [
      { shape: 'square', size: 'xs', class: 'rounded-ws-control-sm' },
      { shape: 'square', size: 'sm', class: 'rounded-ws-control-md' },
      { shape: 'square', size: 'md', class: 'rounded-ws-control-lg' },
      { shape: 'square', size: 'lg', class: 'rounded-ws-control-lg' },
      { shape: 'square', size: 'xl', class: 'rounded-ws-control-lg' },
      { shape: 'square', size: '2xl', class: 'rounded-ws-container-lg' },
    ],
    defaultVariants: {
      size: 'md',
      shape: 'round',
      hasStatus: false,
    },
  },
);
