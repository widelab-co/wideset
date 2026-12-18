import type React from 'react';
import { cn } from 'src/lib/utils';

import { useTextInputContext } from './TextInput.context';
import type { TextInputInfoProps } from './TextInput.types';
import { textInputInfoVariants } from './TextInput.variants';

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
