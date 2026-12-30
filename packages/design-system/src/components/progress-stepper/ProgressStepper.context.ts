import { createContext, useContext } from 'react';

import type { ProgressStepperContextValue } from './ProgressStepper.types';

export const ProgressStepperContext = createContext<ProgressStepperContextValue | undefined>(
  undefined,
);

export const useProgressStepperContext = () => {
  const context = useContext(ProgressStepperContext);

  if (!context) {
    throw new Error('useProgressStepperContext must be used within a <ProgressStepper>');
  }

  return context;
};
