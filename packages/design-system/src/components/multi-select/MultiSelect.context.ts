import { createContext } from 'react';

import type { MultiSelectTriggerProps } from './MultiSelect.types';

/** Trigger props set on `MultiSelect`, for a composed `MultiSelect.Trigger`. */
export const MultiSelectRootPropsContext = createContext<MultiSelectTriggerProps | null>(null);
