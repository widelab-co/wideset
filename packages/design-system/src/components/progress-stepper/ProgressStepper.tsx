import { Children, useMemo } from 'react';
import { cn } from 'src/lib/utils';

import { ProgressStepperContext } from './ProgressStepper.context';
import type {
  ProgressStepperProps,
  ProgressStepperWithSubComponents,
} from './ProgressStepper.types';
import { progressStepperVariants } from './ProgressStepper.variants';
import { ProgressStepperIcon } from './ProgressStepperIcon';
import { ProgressStepperStep } from './ProgressStepperStep';

const ProgressStepper = (({
  ref,
  className,
  steps,
  activeStep = 0,
  orientation = 'horizontal',
  onStepChange,
  allStepsClickable,
  disabled,
  children,
  ...props
}: ProgressStepperProps) => {
  const contextValue = useMemo(
    () => ({ activeStep, orientation, disabled, allStepsClickable, onStepChange }),
    [activeStep, orientation, disabled, allStepsClickable, onStepChange],
  );
  const hasComposedSteps = Children.toArray(children).length > 0;

  return (
    <ProgressStepperContext value={contextValue}>
      <ol
        ref={ref}
        data-slot="progress-stepper"
        className={cn(progressStepperVariants({ orientation }), className)}
        {...props}
      >
        {hasComposedSteps
          ? children
          : steps?.map(({ title, caption, status }, index) => (
              <ProgressStepperStep
                key={title}
                step={index}
                status={status}
                onClick={(stepIndex: number) => onStepChange?.(stepIndex)}
                title={title}
                caption={caption}
              />
            ))}
      </ol>
    </ProgressStepperContext>
  );
}) as ProgressStepperWithSubComponents;

ProgressStepper.displayName = 'ProgressStepper';

ProgressStepper.Step = ProgressStepperStep;
ProgressStepper.Icon = ProgressStepperIcon;

export { ProgressStepper };
