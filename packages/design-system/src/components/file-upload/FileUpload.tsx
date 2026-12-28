import React from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { useFormFieldControlPart } from '../form-field/FormField.context';
import type { FileUploadProps, FileUploadWithSubComponents } from './FileUpload.types';
import { FileUploadDropzone } from './FileUploadDropzone';
import { FileUploadTrigger } from './FileUploadTrigger';

/**
 * The upload trigger — a dropzone or a button — plus, when a file-handling
 * library hands one over, its hidden file input. Purely presentational: the
 * library owns state, drag tracking and the picker; `onBrowse` is its `open()`.
 */
const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      className,
      disabled = false,
      inputProps,
      labels,
      type = 'dropzone',
      browse,
      onBrowse,
      isDragActive,
      zoneProps,
      defaultMotion,
      ...props
    },
    ref,
  ) => {
    const motion = useDefaultMotion(defaultMotion);
    const controlPart = useFormFieldControlPart();

    return (
      <div
        ref={ref}
        data-slot="file-upload"
        {...controlPart}
        className={cn('flex flex-col', className)}
        {...props}
      >
        {inputProps && (
          <input
            type="file"
            tabIndex={-1}
            {...inputProps}
            disabled={disabled || inputProps.disabled}
            className={cn('sr-only', inputProps.className)}
          />
        )}

        {type === 'button' ? (
          <FileUploadTrigger
            disabled={disabled}
            onBrowse={onBrowse}
            label={labels?.upload}
            defaultMotion={motion}
          />
        ) : (
          <FileUploadDropzone
            disabled={disabled}
            isDragActive={isDragActive}
            browse={browse}
            onBrowse={onBrowse}
            zoneProps={zoneProps}
            labels={labels}
            defaultMotion={motion}
          />
        )}
      </div>
    );
  },
) as FileUploadWithSubComponents;

FileUpload.displayName = 'FileUpload';
FileUpload.Dropzone = FileUploadDropzone;
FileUpload.Trigger = FileUploadTrigger;

export { FileUpload };
