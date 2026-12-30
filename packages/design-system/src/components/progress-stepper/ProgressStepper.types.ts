import type { VariantProps } from 'class-variance-authority';
import type {
  ComponentProps,
  ComponentType,
  FC,
  HTMLAttributes,
  ReactNode,
  Ref,
  RefAttributes,
} from 'react';

import type { progressStepperIconVariants } from './ProgressStepper.variants';

export type ProgressStepperOrientation = 'horizontal' | 'vertical';

/** A sequence of named steps showing workflow progress. */
export type ProgressStepperProps = Omit<ComponentProps<'ol'>, 'children'> & {
  /** @deprecated Render a `ProgressStepper.Step` for each step instead. Ignored when there are `children`. */
  steps?: Array<{
    /** Title displayed for this item. */
    title: string;
    /** Supporting caption displayed below the title. */
    caption?: string;
    /** Semantic status used for the icon and colors. */
    status?: ProgressStepperIconProps['status'];
  }>;
  /** The 0-based index of the currently active step. Steps before this index are marked completed, steps after are incomplete. Set to the number of steps to mark all steps complete. */
  activeStep?: number;
  /** Layout direction of the stepper. */
  orientation?: ProgressStepperOrientation;
  /** Called with the 0-based step index when the user clicks a step. */
  onStepChange?: (step: number) => void;
  /** When `true`, future steps are also clickable, not just past and active steps. */
  allStepsClickable?: boolean;
  /** Disables all step interactions, whatever `disabled` is on a step. */
  disabled?: boolean;
  /** The steps: one `ProgressStepper.Step` each. */
  children?: ReactNode;
};

/** An icon rendered within `ProgressStepper`. */
export type ProgressStepperIconProps = Omit<ComponentProps<'div'>, 'onClick' | 'ref'> & {
  /** Ref to the rendered element: a `div`, or a `button` when `interactive`. */
  ref?: Ref<HTMLDivElement | HTMLButtonElement>;
  /** Zero-based step index. */
  step: number;
  /** Layout direction of the component. */
  orientation?: ProgressStepperOrientation;
  /** Allows users to activate steps. */
  interactive?: boolean;
  /** Called with the zero-based step index when the step is activated. */
  onClick?: (step: number) => void;
  /** Accessible name of the icon button when `interactive`, from its zero-based step. Defaults to `Step 1`, `Step 2`, … */
  stepAriaLabel?: (step: number) => string;
} & VariantProps<typeof progressStepperIconVariants>;

/** An individual stage in the progress indicator. */
export type ProgressStepperStepProps = Omit<
  HTMLAttributes<HTMLLIElement> & RefAttributes<HTMLLIElement>,
  'children' | 'onClick'
> &
  Omit<
    ProgressStepperIconProps,
    'interactive' | 'title' | 'orientation' | 'stepAriaLabel' | 'ref'
  > & {
    /** Ref to the rendered `li`. */
    ref?: Ref<HTMLLIElement>;
    /** Title displayed for this item. */
    title: string;
    /** Supporting caption displayed below the title. */
    caption?: string;
    /** Layout direction of the step. Defaults to the `orientation` of the `ProgressStepper`. */
    orientation?: ProgressStepperOrientation;
  };

export type ProgressStepperContextValue = Pick<
  ProgressStepperProps,
  'orientation' | 'disabled' | 'allStepsClickable' | 'onStepChange'
> & { activeStep: number };

export type ProgressStepperWithSubComponents = FC<ProgressStepperProps> & {
  Step: ComponentType<ProgressStepperStepProps>;
  Icon: ComponentType<ProgressStepperIconProps>;
};
