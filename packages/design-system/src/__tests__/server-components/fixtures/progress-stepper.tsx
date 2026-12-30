import { ProgressStepper, ProgressStepperStep } from '@wideset/react';

export default function ProgressStepperComposed() {
  return (
    <ProgressStepper activeStep={1}>
      <ProgressStepperStep step={0} title="Account" />
      <ProgressStepperStep step={1} title="Billing" />
      <ProgressStepperStep step={2} title="Review" />
    </ProgressStepper>
  );
}
