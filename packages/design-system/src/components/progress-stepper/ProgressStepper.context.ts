import { createContext, useContext } from 'react';

import type { ProgressStepperContextValue } from './ProgressStepper.types';

export const ProgressStepperContext = createContext<ProgressStepperContextValue | null>(null);

export const useProgressStepperContext = () => useContext(ProgressStepperContext);
