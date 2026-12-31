import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { Popup } from '../popup/Popup';
import { selectContentVariants } from '../select/Select.variants';
import { useComboBoxContext } from './ComboBox.context';
import type { ComboBoxPopupProps } from './ComboBox.types';

export const ComboBoxPopup = ({ className, defaultMotion, ...props }: ComboBoxPopupProps) => {
  const { motion: comboBoxMotion, inputRef, onEscape } = useComboBoxContext();
  const motion = useDefaultMotion(defaultMotion ?? comboBoxMotion);

  return (
    <Popup.Container
      defaultMotion={motion}
      sideOffset={4}
      collisionPadding={10}
      className={cn(
        selectContentVariants({ position: 'popper' }),
        'max-h-[var(--radix-popover-content-available-height)] w-[var(--radix-popover-trigger-width)] min-w-[var(--radix-popover-trigger-width)]',
        className,
      )}
      onEscapeKeyDown={(event) => {
        event.preventDefault();
        if (event.target !== inputRef?.current) onEscape();
      }}
      onOpenAutoFocus={(event) => event.preventDefault()}
      onCloseAutoFocus={(event) => event.preventDefault()}
      {...props}
    />
  );
};

ComboBoxPopup.displayName = 'ComboBoxPopup';
