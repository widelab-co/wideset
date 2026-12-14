import type { IconSource, RemixiconProps } from '../../types/icon.types';

/** Props for the internal `Icon` renderer behind every `icon` prop. */
export type IconProps = RemixiconProps & {
  /** The icon to render: a Remix icon component or an element of one. */
  icon: IconSource;
  /** Classes merged onto the rendered `<svg>`. */
  className?: string;
  /** Part marker of the component rendering the icon. */
  'data-slot'?: string;
};
