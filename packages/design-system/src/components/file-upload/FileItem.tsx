import { RiDeleteBinLine, RiErrorWarningFill } from '@remixicon/react';
import { forwardRef, useId, useMemo } from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { IconButton } from '../button/IconButton';
import { FileItemContext } from './FileItem.context';
import type { FileItemProps, FileItemWithSubComponents } from './FileItem.types';
import { fileItemContentVariants, fileItemVariants } from './FileItem.variants';
import { FileItemDescription } from './FileItemDescription';
import { FileItemError } from './FileItemError';
import { FileItemInfo } from './FileItemInfo';
import { FileItemMessage } from './FileItemMessage';
import { FileItemSpinner } from './FileItemSpinner';
import { FileItemThumbnail } from './FileItemThumbnail';
import { FileItemTitle } from './FileItemTitle';

/**
 * One file: thumbnail, title, a secondary line, and the trailing control — a
 * spinner while loading, the remove `IconButton` once done, the warning icon
 * on error. `FileItem.Error` and `FileItem.Message` go under the row wherever they are written.
 */
const FileItem = forwardRef<HTMLDivElement, FileItemProps>(
  (
    {
      variant,
      isLoading = false,
      hasError = false,
      onRemove,
      removeLabel,
      defaultMotion,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const motion = useDefaultMotion(defaultMotion);
    const loading = !hasError && isLoading;
    const state = hasError ? 'error' : loading ? 'uploading' : 'success';
    const showRemove = !loading && !!onRemove;
    const titleId = useId();
    const removeId = useId();
    const context = useMemo(() => ({ hasError, titleId }), [hasError, titleId]);

    return (
      <FileItemContext.Provider value={context}>
        <div
          ref={ref}
          data-slot="file-item"
          className={cn(fileItemVariants({ variant, state }), className)}
          {...props}
        >
          <div className={fileItemContentVariants({ state })}>
            {children}

            {(loading || hasError || showRemove) && (
              <div className="gap-ws-7 flex shrink-0 items-center">
                {loading && (
                  <span
                    data-slot="file-item-loading"
                    className="size-ws-14 flex shrink-0 items-center justify-center"
                  >
                    <FileItemSpinner
                      aria-hidden="true"
                      focusable="false"
                      className="size-ws-control-sm text-ws-dynamic-secondary-default animate-spin"
                    />
                  </span>
                )}
                {hasError && (
                  <RiErrorWarningFill
                    aria-hidden="true"
                    focusable="false"
                    className="size-ws-control-md text-ws-semantic-negative shrink-0"
                  />
                )}
                {showRemove && (
                  <IconButton
                    icon={RiDeleteBinLine}
                    variant="secondary"
                    preset="ghost"
                    size="sm"
                    onClick={onRemove}
                    defaultMotion={motion}
                    id={removeId}
                    aria-label={removeLabel ?? 'Remove'}
                    aria-labelledby={removeLabel ? undefined : `${removeId} ${titleId}`}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </FileItemContext.Provider>
    );
  },
) as FileItemWithSubComponents;

FileItem.displayName = 'FileItem';
FileItem.Thumbnail = FileItemThumbnail;
FileItem.Info = FileItemInfo;
FileItem.Title = FileItemTitle;
FileItem.Description = FileItemDescription;
FileItem.Error = FileItemError;
FileItem.Message = FileItemMessage;

export { FileItem };
