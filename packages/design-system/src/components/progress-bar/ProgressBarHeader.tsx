import { cn } from 'src/lib/utils';

import { useProgressBarContext } from './ProgressBar.context';
import type { ProgressBarHeaderProps } from './ProgressBar.types';

const ProgressBarHeader = ({ ref, className, ...props }: ProgressBarHeaderProps) => {
  useProgressBarContext();

  return (
    <div
      ref={ref}
      data-slot="progress-bar-header"
      className={cn('gap-ws-3 flex items-center justify-between', className)}
      {...props}
    />
  );
};
ProgressBarHeader.displayName = 'ProgressBar.Header';

export { ProgressBarHeader };
