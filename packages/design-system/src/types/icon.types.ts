import type { RemixiconComponentType } from '@remixicon/react';
import type { ComponentProps, ReactElement } from 'react';

/**
 * Props a Remix icon accepts. The package exports the component type but not its
 * props, so derive them — needed by every `*.Icon` subcomponent that spreads the
 * caller's props onto the icon it renders.
 *
 * `RemixiconProps` is narrower than `SVGProps<SVGSVGElement>`: it drops `color`,
 * `size`, `width`, `height`, `fill` and `viewBox` (the package owns those) and
 * forbids `children`. Size and colour are set with utilities instead — see the
 * `.remixicon` rule in `src/styles/utilities/overrides.css`.
 */
export type RemixiconProps = Omit<ComponentProps<RemixiconComponentType>, 'color' | 'size'> & {
  children?: never;
};

/**
 * An icon from `@remixicon/react`, as the component (`RiCheckLine`) or as an element
 * (`<RiCheckLine />`). Both get the part's size, colour and `aria-hidden`; props written on the
 * element (`className`, `aria-hidden`, `focusable`, `data-slot`) win over the part's. In a React
 * Server Component pass the element: a component is a function, and React cannot pass a function
 * to a Client Component.
 */
export type IconSource = RemixiconComponentType | ReactElement;
