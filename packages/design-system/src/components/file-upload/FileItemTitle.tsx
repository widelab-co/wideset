import { cn } from 'src/lib/utils';

import { useFileItemContext } from './FileItem.context';
import type { FileItemTitleProps } from './FileItem.types';

/** The file name. `Label/Strong/Small` in `Static/Text/Strong`, truncated on one line. */
export const FileItemTitle = ({ className, ...props }: FileItemTitleProps) => {
  const { titleId } = useFileItemContext();

  return (
    <span
      data-slot="file-item-title"
      className={cn('typography-label-strong-sm text-ws-static-strong truncate', className)}
      {...props}
      id={titleId}
    />
  );
};

FileItemTitle.displayName = 'FileItem.Title';
