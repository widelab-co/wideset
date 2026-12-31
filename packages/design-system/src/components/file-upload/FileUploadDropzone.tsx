import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { RiUpload2Line } from '@remixicon/react';
import type { HTMLAttributes, KeyboardEvent, RefAttributes } from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { Button } from '../button/Button';
import { useFormFieldControl, useFormFieldControlPart } from '../form-field/FormField.context';
import type { FileUploadDropzoneProps } from './FileUpload.types';
import {
  dropzoneMotionVariants,
  dropzoneStrokeMotionVariants,
  dropzoneVariants,
} from './FileUpload.variants';

const ZONE_ACTIVATION_PROPS = ['onClick', 'onKeyDown', 'onKeyUp', 'tabIndex', 'role'] as const;

const dropOnly = (zoneProps?: HTMLAttributes<HTMLElement> & RefAttributes<HTMLElement>) => {
  if (!zoneProps) return undefined;
  const rest = { ...zoneProps };
  ZONE_ACTIVATION_PROPS.forEach((key) => delete rest[key]);
  return rest;
};

/**
 * The drop area. With `browse` it carries a Browse button (Figma's
 * `Type=Button`); without one the whole zone is the control (`Type=Area`).
 * Either way `onBrowse` opens the picker. Wire `zoneProps` to a file-handling
 * library's root props for drag and drop.
 */
export const FileUploadDropzone = ({
  ref,
  disabled = false,
  isDragActive = false,
  browse = false,
  onBrowse,
  zoneProps,
  labels,
  defaultMotion,
}: FileUploadDropzoneProps) => {
  const motion = useDefaultMotion(defaultMotion);
  const zoneRef = useComposedRefs<HTMLElement>(ref, zoneProps?.ref);
  const type = browse ? 'button' : 'area';
  const controlPart = useFormFieldControlPart();
  const fieldAria = useFormFieldControl(
    browse
      ? {}
      : {
          'aria-describedby': zoneProps?.['aria-describedby'],
          'aria-invalid': zoneProps?.['aria-invalid'],
        },
  );

  const dropzoneLabel = isDragActive
    ? (labels?.dropzoneActive ?? 'Drop files here')
    : browse
      ? (labels?.dropzoneBrowse ?? 'Drop files here to upload or...')
      : (labels?.dropzone ?? 'Click or drop files to upload');

  const open = () => {
    if (!disabled) onBrowse();
  };

  const areaProps =
    type === 'area'
      ? {
          ...fieldAria,
          role: 'button',
          tabIndex: disabled ? -1 : 0,
          'aria-disabled': disabled || undefined,
          onClick: open,
          onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            open();
          },
        }
      : undefined;

  return (
    <div
      data-slot="file-upload-dropzone"
      {...controlPart}
      {...dropOnly(zoneProps)}
      {...areaProps}
      ref={zoneRef}
      className={cn(
        dropzoneVariants({ type, disabled, isDragActive }),
        dropzoneMotionVariants({ enabled: motion }),
        zoneProps?.className,
      )}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        <rect
          x="0.5"
          y="0.5"
          strokeWidth="1"
          strokeDasharray="4 4"
          strokeDashoffset="0.5"
          className={cn(
            'h-[calc(100%-1px)] w-[calc(100%-1px)] fill-none stroke-(--dropzone-stroke) [rx:var(--radius-ws-container-md)]',
            dropzoneStrokeMotionVariants({ enabled: motion }),
          )}
        />
      </svg>
      <RiUpload2Line aria-hidden="true" focusable="false" className="size-ws-12 shrink-0" />
      <div className="gap-ws-9 flex w-full flex-col items-center">
        <span className="typography-label-sm text-center">{dropzoneLabel}</span>
        {browse && (
          <Button
            {...fieldAria}
            variant="secondary"
            preset="border"
            size="sm"
            disabled={disabled}
            className={cn(isDragActive && 'pointer-events-none opacity-0')}
            onClick={() => onBrowse()}
            type="button"
            defaultMotion={motion}
          >
            {labels?.browse ?? 'Browse files'}
          </Button>
        )}
      </div>
    </div>
  );
};

FileUploadDropzone.displayName = 'FileUpload.Dropzone';
