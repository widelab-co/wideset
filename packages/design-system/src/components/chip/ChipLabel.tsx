import { cn } from 'src/lib/utils';

import { useChipContext } from './Chip.context';
import type { ChipLabelProps } from './Chip.types';
import { chipLabelVariants } from './Chip.variants';

const ChipLabel = ({ ref, className, ...props }: ChipLabelProps) => {
  useChipContext();

  return (
    <span
      ref={ref}
      className={cn(chipLabelVariants(), className)}
      data-slot="chip-label"
      {...props}
    />
  );
};

ChipLabel.displayName = 'Chip.Label';

export { ChipLabel };
