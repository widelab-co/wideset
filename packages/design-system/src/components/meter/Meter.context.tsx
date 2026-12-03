import { createContext, useContext } from 'react';

import type { MeterContextValue } from './Meter.types';

export const MeterContext = createContext<MeterContextValue | undefined>(undefined);

export const useMeterContext = () => {
  const context = useContext(MeterContext);

  if (!context) {
    throw new Error('useMeterContext must be used within a <Meter>');
  }

  return context;
};
