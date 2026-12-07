import { useCallback, useState } from 'react';

/**
 * The ids of a component's mounted parts, in mount order, so the root points ARIA only at
 * elements that exist. `register` adds an id and returns the cleanup that removes it.
 */
export const usePartIds = () => {
  const [ids, setIds] = useState<string[]>([]);
  const register = useCallback((partId: string) => {
    setIds((current) => [...current, partId]);
    return () =>
      setIds((current) => {
        const index = current.lastIndexOf(partId);
        return index === -1 ? current : current.filter((_, i) => i !== index);
      });
  }, []);
  return [ids, register] as const;
};
