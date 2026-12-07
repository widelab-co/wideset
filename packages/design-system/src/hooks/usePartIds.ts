import { useCallback, useState } from 'react';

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
