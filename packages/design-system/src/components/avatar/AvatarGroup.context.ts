import { createContext, type CSSProperties, useContext } from 'react';

import { type AvatarColor, getAvatarColor } from './Avatar.colors';
import type { AvatarGroupContextType } from './Avatar.types';

export const AvatarGroupContext = createContext<AvatarGroupContextType | undefined>(undefined);

export const useAvatarGroupContext = () => useContext(AvatarGroupContext);

export type AvatarGroupHues = {
  pin: (color: AvatarColor) => void;
  pick: (id: string, initials: string) => AvatarColor;
  claim: (id: string, color: AvatarColor) => void;
  release: (id: string) => void;
  order: (id: string) => number;
};

export const createAvatarGroupHues = (): AvatarGroupHues => {
  const pinned = new Set<AvatarColor>();
  const picked = new Map<string, AvatarColor>();
  const positions = new Map<string, number>();
  return {
    pin: (color) => {
      pinned.add(color);
    },
    pick: (id, initials) => {
      const known = picked.get(id);
      if (known) return known;
      const color = getAvatarColor(initials, [...pinned, ...picked.values()]);
      picked.set(id, color);
      return color;
    },
    claim: (id, color) => {
      picked.set(id, color);
    },
    release: (id) => {
      picked.delete(id);
    },
    order: (id) => {
      if (!positions.has(id)) positions.set(id, positions.size);
      return positions.get(id)!;
    },
  };
};

export const AvatarGroupHuesContext = createContext<AvatarGroupHues | undefined>(undefined);

export const useAvatarGroupHues = () => useContext(AvatarGroupHuesContext);

/** Earlier avatars stack above later ones: the group turns this position into a z-index. */
export const avatarOrderStyle = (order: number) => ({ '--avatar-order': order }) as CSSProperties;
