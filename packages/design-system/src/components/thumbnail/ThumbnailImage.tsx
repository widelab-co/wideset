import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { RiImageFill } from '@remixicon/react';
import { forwardRef, useEffect, useRef, useState } from 'react';
import { cn } from 'src/lib/utils';

import type { ThumbnailImageProps } from './Thumbnail.types';
import { thumbnailFallbackClassName } from './Thumbnail.variants';
import { ThumbnailIcon } from './ThumbnailIcon';

export const ThumbnailImage = forwardRef<HTMLImageElement, ThumbnailImageProps>(
  ({ src, alt, size, className, onError, onLoad, ...props }, ref) => {
    const imageRef = useRef<HTMLImageElement>(null);
    const composedRef = useComposedRefs(ref, imageRef);
    const [failedSource, setFailedSource] = useState<string>();
    if (failedSource !== undefined && failedSource !== src) setFailedSource(undefined);
    const hasError = failedSource === src;

    useEffect(() => {
      // An image from the server HTML can fail before React attaches onError.
      const image = imageRef.current;
      if (image?.complete && image.naturalWidth === 0) {
        setFailedSource(image.getAttribute('src') ?? undefined);
      }
    }, []);

    return (
      <>
        <img
          ref={composedRef}
          data-slot="thumbnail-image"
          src={src}
          alt={alt}
          className={cn('size-full object-cover', className, hasError && 'hidden')}
          {...props}
          onError={(event) => {
            setFailedSource(src);
            onError?.(event);
          }}
          onLoad={(event) => {
            setFailedSource(undefined);
            onLoad?.(event);
          }}
        />
        {hasError && (
          <span
            data-slot="thumbnail-fallback"
            role={alt ? 'img' : undefined}
            aria-label={alt || undefined}
            aria-hidden={alt ? props['aria-hidden'] : true}
            className={thumbnailFallbackClassName}
          >
            <ThumbnailIcon icon={RiImageFill} size={size} />
          </span>
        )}
      </>
    );
  },
);

ThumbnailImage.displayName = 'Thumbnail.Image';
