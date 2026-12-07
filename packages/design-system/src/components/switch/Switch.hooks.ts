import { useCallback, useLayoutEffect, useState } from 'react';

export const useHasMounted = () => {
  const [hasMounted, setHasMounted] = useState(false);
  useLayoutEffect(() => setHasMounted(true), []);
  return hasMounted;
};

export const useDescriptionIds = () => {
  const [ids, setIds] = useState<string[]>([]);
  const register = useCallback((descriptionId: string) => {
    setIds((current) => [...current, descriptionId]);
    return () =>
      setIds((current) => {
        const index = current.lastIndexOf(descriptionId);
        return index === -1 ? current : current.filter((_, i) => i !== index);
      });
  }, []);
  return [ids, register] as const;
};
