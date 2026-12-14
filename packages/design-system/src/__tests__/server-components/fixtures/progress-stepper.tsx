import { ProgressStepper, ProgressStepperStep } from '@wideset/react';

export default function ProgressStepperComposed() {
  return (
    <ProgressStepper>
      <ProgressStepperStep step={0} status="completed" orientation="horizontal" title="Account" />
      <ProgressStepperStep step={1} status="active" orientation="horizontal" title="Billing" />
      <ProgressStepperStep step={2} status="incomplete" orientation="horizontal" title="Review" />
    </ProgressStepper>
  );
}
