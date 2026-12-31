import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { IconButton } from '../button/IconButton';
import { useTextInputContext } from './TextInput.context';
import type { TextInputIconButtonProps } from './TextInput.types';

const ICON_BUTTON_SIZE = { sm: 'xs', md: 'sm', lg: 'sm' } as const;

export const TextInputIconButton = ({
  onClick,
  className,
  defaultMotion,
  ...props
}: TextInputIconButtonProps) => {
  const { size, motion } = useTextInputContext();

  return (
    <IconButton
      data-slot="text-input-icon-button"
      preset="ghost"
      variant="secondary"
      onClick={(event) => {
        event.stopPropagation();
        onClick?.(event);
      }}
      className={cn(className)}
      defaultMotion={defaultMotion ?? motion}
      {...omitUndefined(props)}
      data-affix-content="icon-button"
      size={ICON_BUTTON_SIZE[size ?? 'md']}
    />
  );
};

TextInputIconButton.displayName = 'TextInput.IconButton';
