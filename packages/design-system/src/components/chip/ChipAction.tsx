import { cn } from 'src/lib/utils';

import { useChipContext } from './Chip.context';
import type { ChipActionProps } from './Chip.types';
import { chipActionVariants, chipMotionVariants } from './Chip.variants';

const ChipAction = ({ ref, className, disabled, type = 'button', ...props }: ChipActionProps) => {
  const { size, variant, style, disabled: chipDisabled, motion } = useChipContext();

  return (
    <button
      ref={ref}
      type={type}
      disabled={chipDisabled || disabled}
      className={cn(
        chipActionVariants({ size, variant, style }),
        chipMotionVariants({ enabled: motion }),
        className,
      )}
      data-slot="chip-action"
      {...props}
    />
  );
};

ChipAction.displayName = 'Chip.Action';

export { ChipAction };
