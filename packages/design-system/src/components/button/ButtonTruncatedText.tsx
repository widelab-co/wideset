import { cn } from 'src/lib/utils';

import type { ButtonTruncatedTextProps } from './Button.types';

const ButtonTruncatedText = ({ className, ...props }: ButtonTruncatedTextProps) => (
  <span
    data-slot="button-truncated-text"
    className={cn('px-ws-2 min-w-0 truncate', className)}
    {...props}
  />
);

ButtonTruncatedText.displayName = 'Button.TruncatedText';

export { ButtonTruncatedText };
