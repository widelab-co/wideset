import { forwardRef, useEffect } from 'react';
import { cn } from 'src/lib/utils';

import { useFileItemContext } from './FileItem.context';
import type { FileItemErrorProps } from './FileItem.types';

/** The failed upload's headline under the row, in the negative colour. Pair it with `hasError`. */
export const FileItemError = forwardRef<HTMLSpanElement, FileItemErrorProps>(
  ({ className, ...props }, ref) => {
    const { hasError } = useFileItemContext();

    useEffect(() => {
      if (!hasError) {
        // eslint-disable-next-line no-console
        console.warn('FileItem: `FileItem.Error` needs `hasError` on the FileItem.');
      }
    }, [hasError]);

    return (
      <span
        ref={ref}
        data-slot="file-item-error"
        className={cn('typography-label-strong-sm text-ws-semantic-negative', className)}
        {...props}
      />
    );
  },
);

FileItemError.displayName = 'FileItem.Error';
