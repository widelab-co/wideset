/** The playground's stage: a three-step checkout on its second step, its props set from the rail. */
import { ProgressStepper, type ProgressStepperProps } from '@wideset/react';

export default function ProgressStepperDefault(props: Partial<ProgressStepperProps>) {
  return (
    <div className="w-[30rem] max-w-full">
      <ProgressStepper activeStep={1} {...props}>
        <ProgressStepper.Step step={0} title="Account" caption="Your details" />
        <ProgressStepper.Step step={1} title="Billing" caption="Plan and card" />
        <ProgressStepper.Step step={2} title="Review" caption="Confirm and pay" />
      </ProgressStepper>
    </div>
  );
}
