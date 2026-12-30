import { cn } from 'src/lib/utils';

import type { FileItemInfoProps } from './FileItem.types';

export const FileItemInfo = ({ className, ...props }: FileItemInfoProps) => (
  <div
    data-slot="file-item-info"
    className={cn('gap-ws-2 flex min-w-0 flex-1 flex-col', className)}
    {...props}
  />
);

FileItemInfo.displayName = 'FileItem.Info';
