import type * as ToolbarPrimitive from '@radix-ui/react-toolbar';
import type { VariantProps } from 'class-variance-authority';
import type {
  ComponentPropsWithoutRef,
  ForwardRefExoticComponent,
  ReactNode,
  RefAttributes,
} from 'react';

import type { MotionProps } from '../../motion/Motion.types';
import type { actionBarVariants } from './ActionBar.variants';
import type { ActionBarActions } from './ActionBarActions';
import type { ActionBarItem } from './ActionBarItem';
import type { ActionBarLabel } from './ActionBarLabel';

/** A floating container for actions on what the user is working on. */
export type ActionBarProps = {
  /** Controls visibility of the action bar. Defaults to `false`. */
  isOpen?: boolean;
  /** `ActionBar.Label` and `ActionBar.Actions`. */
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'> &
  VariantProps<typeof actionBarVariants> &
  MotionProps;

/** The bar's text, such as "4 rows selected" or "Unsaved changes". */
export type ActionBarLabelProps = ComponentPropsWithoutRef<'p'>;

/** The raised segment holding the actions: a toolbar, one Tab stop, arrow keys between items. */
export type ActionBarActionsProps = ComponentPropsWithoutRef<typeof ToolbarPrimitive.Root> & {
  /** Accessible name of the toolbar. Defaults to `'Actions'`. */
  'aria-label'?: string;
  /** `ActionBar.Item`s, each wrapping one control. */
  children?: ReactNode;
};

/** One control in the toolbar; wrap a Button, IconButton or Checkbox with `asChild`. */
export type ActionBarItemProps = ComponentPropsWithoutRef<typeof ToolbarPrimitive.Button> & {
  /** Text of a small tooltip shown on hover and focus. On an icon-only control, repeat its `aria-label`. */
  tooltip?: ReactNode;
};

export type ActionBarWithSubComponents = ForwardRefExoticComponent<
  ActionBarProps & RefAttributes<HTMLDivElement>
> & {
  Label: typeof ActionBarLabel;
  Actions: typeof ActionBarActions;
  Item: typeof ActionBarItem;
};
