import { Slot } from '@radix-ui/react-slot';
import { cn } from 'src/lib/utils';

import type { TextLinkProps } from './TextLink.types';
import { textLinkVariants } from './TextLink.variants';

export const TextLink = ({
  ref,
  asChild = false,
  className,
  underline,
  ...props
}: TextLinkProps) => {
  const Comp = asChild ? Slot : 'a';
  return (
    <Comp
      ref={ref}
      data-slot="text-link"
      className={cn(textLinkVariants({ underline }), className)}
      {...props}
    />
  );
};

TextLink.displayName = 'TextLink';
