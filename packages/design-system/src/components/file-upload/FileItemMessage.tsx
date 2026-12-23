import { forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import type { FileItemMessageProps } from './FileItem.types';

/** Supporting text under the row, after `FileItem.Error`: what went wrong or how to fix it. */
export const FileItemMessage = forwardRef<HTMLDivElement, FileItemMessageProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="file-item-message"
      className={cn('typography-body-md text-ws-static-base gap-ws-3 flex flex-col', className)}
      {...props}
    />
  ),
);

FileItemMessage.displayName = 'FileItem.Message';
