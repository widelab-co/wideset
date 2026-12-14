import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { forwardRef, useEffect, useId } from 'react';
import { cn } from 'src/lib/utils';

import type { AvatarProps, AvatarWithSubComponents } from './Avatar.types';
import { groupItemVariants, selectionRingVariants } from './Avatar.variants';
import { AvatarAgent } from './AvatarAgent';
import { AvatarGroup } from './AvatarGroup';
import { avatarOrderStyle, useAvatarGroupContext, useAvatarGroupHues } from './AvatarGroup.context';
import { AvatarIcon } from './AvatarIcon';
import { AvatarImage } from './AvatarImage';
import { AvatarInitials } from './AvatarInitials';
import { AvatarMore } from './AvatarMore';
import { AvatarStatus } from './AvatarStatus';

/**
 * Represents a user or an agent. The content mode follows the prop you pass:
 * `src` for a photo, `initials` for a monogram, `icon` for a custom glyph,
 * `agent` for the orb, and nothing for the default user icon.
 */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  (
    {
      className,
      src,
      alt,
      initials,
      icon,
      agent,
      fallback,
      status,
      selected,
      size,
      shape,
      color,
      onClick,
      ...rest
    },
    ref,
  ) => {
    const context = useAvatarGroupContext();
    const hues = useAvatarGroupHues();
    const label = rest['aria-label'];
    const labelledBy = rest['aria-labelledby'];
    const named = Boolean(label || labelledBy);
    const statusId = useId();
    if (hues && color) hues.pin(color);
    const order = hues?.order(statusId);
    const groupColor =
      hues && !color && !context?.color && initials && !src
        ? hues.pick(statusId, initials)
        : undefined;
    useEffect(() => {
      if (!hues || !groupColor) return undefined;
      hues.claim(statusId, groupColor);
      return () => hues.release(statusId);
    }, [hues, statusId, groupColor]);

    const unnamedButton = Boolean(onClick) && !named && !agent && !initials && !(src && alt);

    useEffect(() => {
      if (unnamedButton) {
        // eslint-disable-next-line no-console
        console.warn('Avatar: a clickable avatar with only an icon needs `aria-label`.');
      }
    }, [unnamedButton]);

    const renderAvatarContent = () => {
      if (agent) {
        return (
          <AvatarAgent alt={alt} size={size} shape={shape} status={status} className={className} />
        );
      }
      if (src) {
        return (
          <AvatarImage
            src={src}
            alt={alt ?? ''}
            initials={initials}
            fallback={fallback}
            size={size}
            shape={shape}
            status={status}
            className={className}
          />
        );
      }
      if (initials) {
        return (
          <AvatarInitials
            initials={initials}
            size={size}
            shape={shape}
            status={status}
            color={color ?? groupColor}
            className={className}
          />
        );
      }
      return (
        <AvatarIcon icon={icon} size={size} shape={shape} status={status} className={className} />
      );
    };

    return (
      <AvatarPrimitive.Root
        ref={ref}
        className={cn(
          'relative inline-flex',
          groupItemVariants({ layout: context?.layout }),
          onClick &&
            'focus-visible:wds-focus-visible focus-visible:outline-ws-dynamic-primary-strong-default cursor-pointer',
        )}
        onClick={onClick}
        onKeyDown={
          onClick
            ? (event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                // Keep: a real click, so onClick receives a MouseEvent, not a keyboard event.
                event.currentTarget.click();
              }
            : undefined
        }
        // Keep: aria-label on a span without a role is ignored.
        role={onClick ? 'button' : named ? 'img' : undefined}
        tabIndex={onClick ? 0 : undefined}
        data-slot="avatar"
        {...rest}
        style={order === undefined ? rest.style : { ...rest.style, ...avatarOrderStyle(order) }}
        // Keep: children of an img or a button are not read, so the status joins the name.
        aria-label={label && status ? `${label}, ${status}` : label}
        aria-labelledby={labelledBy && status ? `${labelledBy} ${statusId}` : labelledBy}
      >
        {renderAvatarContent()}
        {selected && (
          <span
            aria-hidden="true"
            className={selectionRingVariants({
              size: size || context?.size,
              shape: shape || context?.shape,
              hasStatus: !!status,
            })}
          />
        )}
        {status && <AvatarStatus status={status} size={size} />}
        {status && labelledBy && (
          <span id={statusId} hidden>
            {status}
          </span>
        )}
      </AvatarPrimitive.Root>
    );
  },
) as AvatarWithSubComponents;

Avatar.displayName = 'Avatar';
Avatar.Agent = AvatarAgent;
Avatar.Group = AvatarGroup;
Avatar.More = AvatarMore;
Avatar.Image = AvatarImage;
Avatar.Icon = AvatarIcon;
Avatar.Initials = AvatarInitials;
Avatar.Status = AvatarStatus;
