import type { VariantProps } from 'class-variance-authority';
import type React from 'react';
import { cn } from 'src/lib/utils';

import { useTextInputContext } from './TextInput.context';
import { textInputInfoVariants } from './TextInput.variants';

export type TextInputInfoProps = React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof textInputInfoVariants> & {
    position: 'prefix' | 'suffix';
    /**
     * What this affix holds. Figma insets an affix by the kind of content it
     * carries, not only by `size` — text sits roomier than an icon, and an icon
     * button (which has padding of its own) tighter than both.
     *
     * Inferred from the parts in `children` when omitted, so the common cases need no prop:
     * `TextInput.Button` and plain text take the text inset, `TextInput.IconButton` and
     * `TextInput.ClearButton` the icon-button inset, anything else the icon inset.
     */
    content?: 'text' | 'icon' | 'iconButton';
  };

export const TextInputInfo = ({
  className,
  children,
  inner,
  position,
  content,
  onClick,
  ...props
}: TextInputInfoProps) => {
  const { inputRef, size, disabled } = useTextInputContext();

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    inputRef.current?.focus();
  };

  return (
    <div
      {...props}
      role="none"
      onClick={handleClick}
      data-disabled={disabled}
      className={cn(
        textInputInfoVariants({ size, position, inner, content: content ?? 'auto' }),
        className,
      )}
    >
      {children}
    </div>
  );
};

TextInputInfo.displayName = 'TextInput.Info';
