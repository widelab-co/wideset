import type { VariantProps } from 'class-variance-authority';
import type {
  ComponentProps,
  ForwardRefExoticComponent,
  HTMLAttributes,
  PropsWithoutRef,
  RefAttributes,
} from 'react';

import type { MotionProps } from '../../motion/Motion.types';
import type { ThumbnailProps } from '../thumbnail/Thumbnail.types';
import type { fileItemVariants } from './FileItem.variants';
import type { FileItemDescription } from './FileItemDescription';
import type { FileItemError } from './FileItemError';
import type { FileItemInfo } from './FileItemInfo';
import type { FileItemMessage } from './FileItemMessage';
import type { FileItemThumbnail } from './FileItemThumbnail';
import type { FileItemTitle } from './FileItemTitle';

/** A file row with metadata and upload feedback. */
export type FileItemProps = ComponentProps<'div'> &
  Pick<VariantProps<typeof fileItemVariants>, 'variant'> &
  MotionProps & {
    /**
     * The upload is in flight: a spinner replaces the remove button.
     */
    isLoading?: boolean;
    /**
     * The upload failed: danger tint (contained) and a warning icon. Figma's `Type=Error`.
     * Say what failed in `FileItem.Error`.
     */
    hasError?: boolean;
    /** Shows the remove button (hidden while loading). */
    onRemove?: () => void;
    /**
     * Accessible label for the remove button. Without it the button reads `Remove` followed by
     * the `FileItem.Title`, or `Remove` alone when there is no title.
     */
    removeLabel?: string;
  };

/** A file preview inferred from its name, MIME type, or explicit content. */
export type FileItemThumbnailProps = ThumbnailProps & {
  /**
   * File name. When no `type`, `src`, `text` or `icon` is given, the file
   * kind is read off its extension — `report.pdf` shows the PDF tile.
   */
  name?: string;
  /** MIME type of the file; takes precedence over the extension when inferring the kind. */
  mimeType?: string;
};

/** The primary title text. */
/** The id is set by `FileItem`, which names the remove button after the title. */
export type FileItemTitleProps = Omit<HTMLAttributes<HTMLSpanElement>, 'id'>;

/** Several children are separated by a thin vertical rule — `1.2 MB | 2 seconds left`. */
export type FileItemDescriptionProps = HTMLAttributes<HTMLSpanElement>;

/** Groups the title and description inside the file row. */
export type FileItemInfoProps = HTMLAttributes<HTMLDivElement>;

/** The failed upload's headline, shown under the row. */
export type FileItemErrorProps = HTMLAttributes<HTMLSpanElement>;

/** Supporting text under the row, after the error headline. */
export type FileItemMessageProps = HTMLAttributes<HTMLDivElement>;

export type FileItemWithSubComponents = ForwardRefExoticComponent<
  PropsWithoutRef<FileItemProps> & RefAttributes<HTMLDivElement>
> & {
  Thumbnail: typeof FileItemThumbnail;
  Info: typeof FileItemInfo;
  Title: typeof FileItemTitle;
  Description: typeof FileItemDescription;
  Error: typeof FileItemError;
  Message: typeof FileItemMessage;
};
