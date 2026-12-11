import { RiDeleteBinLine, RiErrorWarningFill } from '@remixicon/react';
import { forwardRef } from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { IconButton } from '../button/IconButton';
import type { FileItemProps, FileItemWithSubComponents } from './FileItem.types';
import { fileItemContentVariants, fileItemVariants } from './FileItem.variants';
import { FileItemDescription } from './FileItemDescription';
import { FileItemInfo } from './FileItemInfo';
import { FileItemSpinner } from './FileItemSpinner';
import { FileItemThumbnail } from './FileItemThumbnail';
import { FileItemTitle } from './FileItemTitle';

/**
 * One file: thumbnail, title, a secondary line, and the trailing control — a
 * spinner while loading, the remove `IconButton` once done, the warning icon
 * on error.
 */
const FileItem = forwardRef<HTMLDivElement, FileItemProps>(
  (
    {
      variant,
      isLoading = false,
      hasError = false,
      error,
      message,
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
    const isError = hasError || !!error;
    const loading = !isError && isLoading;
    const state = isError ? 'error' : loading ? 'uploading' : 'success';
    const showRemove = !loading && !!onRemove;
    const hasMessage = !!message || message === 0;

    return (
      <div
        ref={ref}
        data-slot="file-item"
        className={cn(fileItemVariants({ variant, state }), className)}
        {...props}
      >
        <div className={fileItemContentVariants({ state })}>
          {children}

          {(loading || isError || showRemove) && (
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
              {isError && (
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
                  aria-label={removeLabel ?? 'Remove file'}
                />
              )}
            </div>
          )}
        </div>

        {(!!error || hasMessage) && (
          <div className="gap-ws-3 flex flex-col">
            {error && (
              <span className="typography-label-strong-sm text-ws-semantic-negative">{error}</span>
            )}
            {hasMessage && (
              <div
                data-slot="file-item-message"
                className="typography-body-md text-ws-static-base gap-ws-3 flex flex-col"
              >
                {message}
              </div>
            )}
          </div>
        )}
      </div>
    );
  },
) as FileItemWithSubComponents;

FileItem.displayName = 'FileItem';
FileItem.Thumbnail = FileItemThumbnail;
FileItem.Info = FileItemInfo;
FileItem.Title = FileItemTitle;
FileItem.Description = FileItemDescription;

export { FileItem };
