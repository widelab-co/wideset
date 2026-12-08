import { createContext, type CSSProperties, useContext } from 'react';

import { type AvatarColor, getAvatarColor } from './Avatar.colors';
import type { AvatarGroupContextType } from './Avatar.types';

export const AvatarGroupContext = createContext<AvatarGroupContextType | undefined>(undefined);

export const useAvatarGroupContext = () => useContext(AvatarGroupContext);

export type AvatarGroupHues = {
  pin: (color: AvatarColor) => void;
  pick: (id: string, initials: string) => AvatarColor;
  order: (id: string) => number;
};

export const createAvatarGroupHues = (): AvatarGroupHues => {
  const taken = new Set<AvatarColor>();
  const picked = new Map<string, AvatarColor>();
  const positions = new Map<string, number>();
  return {
    pin: (color) => {
      taken.add(color);
    },
    pick: (id, initials) => {
      const known = picked.get(id);
      if (known) return known;
      const color = getAvatarColor(initials, taken);
      taken.add(color);
      picked.set(id, color);
      return color;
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
