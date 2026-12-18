import { cn } from 'src/lib/utils';

import { Icon } from '../icon/Icon';
import { useChipContext } from './Chip.context';
import type { ChipIconProps } from './Chip.types';
import { chipIconSlotVariants, chipIconVariants } from './Chip.variants';

const ChipIcon = ({ ref, className, icon, ...props }: ChipIconProps) => {
  const { size, variant, style } = useChipContext();

  return (
    <span data-slot="chip-icon" className={chipIconSlotVariants({ size })}>
      <Icon
        icon={icon}
        ref={ref}
        {...props}
        aria-hidden="true"
        focusable="false"
        className={cn(chipIconVariants({ size, variant, style }), className)}
      />
    </span>
  );
};

ChipIcon.displayName = 'Chip.Icon';

export { ChipIcon };
