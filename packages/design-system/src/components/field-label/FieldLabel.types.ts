import type { ComponentProps, FC, ReactNode } from 'react';

import type { FieldLabelAside } from './FieldLabelAside';
import type { FieldLabelRequiredIndicator } from './FieldLabelRequiredIndicator';
import type { FieldLabelSuffix } from './FieldLabelSuffix';
import type { FieldLabelTooltip } from './FieldLabelTooltip';

export type FieldLabelProps = ComponentProps<'label'> & {
  children?: ReactNode;
  /** Shows `FieldLabel.RequiredIndicator`. Set `required` on the control as well. */
  required?: boolean;
};

export type FieldLabelContextValue = { required: boolean };

/** Draws `*` (`aria-hidden`) when the label is `required`; nothing otherwise. */
export type FieldLabelRequiredIndicatorProps = ComponentProps<'span'>;

export type FieldLabelSuffixProps = ComponentProps<'span'>;

export type FieldLabelTooltipProps = Omit<ComponentProps<'button'>, 'children'> & {
  /** Tooltip content. */
  children?: ReactNode;
  /** Defaults to `'More information'`. */
  'aria-label'?: string;
};

export type FieldLabelAsideProps = ComponentProps<'div'>;

export type FieldLabelWithSubComponents = FC<FieldLabelProps> & {
  RequiredIndicator: typeof FieldLabelRequiredIndicator;
  Suffix: typeof FieldLabelSuffix;
  Tooltip: typeof FieldLabelTooltip;
  Aside: typeof FieldLabelAside;
};
