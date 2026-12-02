import type { VariantProps } from 'class-variance-authority';
import type { AnchorHTMLAttributes, ReactNode } from 'react';

import type { textLinkVariants } from './TextLink.variants';

/** A link inside running text. */
export type TextLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> &
  VariantProps<typeof textLinkVariants> & {
    /** Renders the link styling onto its only child, such as your router's link, via Radix Slot. */
    asChild?: boolean;
    /** Link text, read as part of the sentence around it. */
    children?: ReactNode;
    /** Additional CSS classes merged with the link. */
    className?: string;
    /** Destination URL of the native anchor. */
    href?: string;
  };
