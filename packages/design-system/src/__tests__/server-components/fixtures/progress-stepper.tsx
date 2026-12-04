/** ProgressStepper built from steps: the parent finds its steps by their type to number and link them. */
import { ProgressStepper } from '@wideset/react';

export default function ProgressStepperComposed() {
  return (
    <ProgressStepper>
      <ProgressStepper.Step step={0} status="completed" orientation="horizontal" title="Account" />
      <ProgressStepper.Step step={1} status="active" orientation="horizontal" title="Billing" />
      <ProgressStepper.Step step={2} status="incomplete" orientation="horizontal" title="Review" />
    </ProgressStepper>
  );
}
