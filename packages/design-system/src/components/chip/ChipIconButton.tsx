import { RiCloseLine } from '@remixicon/react';
import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { IconButton } from '../button/IconButton';
import { useChipContext } from './Chip.context';
import type { ChipIconButtonProps } from './Chip.types';
import { chipIconButtonVariants, chipMotionVariants } from './Chip.variants';

const ChipIconButton = ({
  ref,
  className,
  disabled,
  icon = RiCloseLine,
  ...props
}: ChipIconButtonProps) => {
  const { size, variant, style, disabled: chipDisabled, motion } = useChipContext();

  return (
    <IconButton
      ref={ref}
      icon={icon}
      preset="ghost"
      variant="secondary"
      size="xs"
      disabled={chipDisabled || disabled}
      defaultMotion={false}
      className={cn(
        chipIconButtonVariants({ size, variant, style }),
        chipMotionVariants({ enabled: motion }),
        className,
      )}
      data-slot="chip-icon-button"
      {...omitUndefined(props)}
    />
  );
};

ChipIconButton.displayName = 'Chip.IconButton';

export { ChipIconButton };
