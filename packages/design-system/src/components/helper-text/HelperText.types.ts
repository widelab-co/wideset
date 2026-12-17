import type { VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import type { helperTextVariants } from './HelperText.variants';

export type HelperTextProps = ComponentProps<'span'> &
  VariantProps<typeof helperTextVariants> & {
    showIcon?: boolean;
  };
