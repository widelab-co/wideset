import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { Button } from '../button/Button';
import { useTextInputContext } from './TextInput.context';
import type { TextInputButtonProps } from './TextInput.types';

const BUTTON_PADDING_RESET = { sm: '-mx-ws-6', md: '-mx-ws-7', lg: '-mx-ws-9' } as const;

export const TextInputButton = ({
  onClick,
  className,
  defaultMotion,
  ...props
}: TextInputButtonProps) => {
  const { size, motion } = useTextInputContext();

  return (
    <Button
      data-slot="text-input-button"
      preset="ghost"
      variant="secondary"
      onClick={(event) => {
        event.stopPropagation();
        onClick?.(event);
      }}
      className={cn(BUTTON_PADDING_RESET[size ?? 'md'], className)}
      defaultMotion={defaultMotion ?? motion}
      {...omitUndefined(props)}
      data-affix-content="text"
      size={size}
    />
  );
};

TextInputButton.displayName = 'TextInput.Button';
