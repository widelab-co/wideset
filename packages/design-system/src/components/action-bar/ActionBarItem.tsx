import * as ToolbarPrimitive from '@radix-ui/react-toolbar';
import { type ComponentRef, forwardRef } from 'react';

import type { ActionBarItemProps } from './ActionBar.types';

const ActionBarItem = forwardRef<ComponentRef<typeof ToolbarPrimitive.Button>, ActionBarItemProps>(
  (props, ref) => <ToolbarPrimitive.Button ref={ref} data-slot="action-bar-item" {...props} />,
);

ActionBarItem.displayName = 'ActionBar.Item';

export { ActionBarItem };
