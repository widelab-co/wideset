/** `activeStep` sets the statuses for you: steps before it are completed, the step itself is active, the rest are incomplete. With `onStepChange`, finished steps and the active one can be clicked, and the rest too once `allStepsClickable` is on. Set `status="error"` on a step to flag a problem the user has to go back and fix; it overrides the computed status. Screen readers hear the active step through `aria-current="step"`. */
import { ProgressStepper } from '@wideset/react';

export default function ProgressStepperStatuses() {
  return (
    <div className="gap-ws-11 flex flex-col items-center">
      <div className="w-[34rem] max-w-full">
        <ProgressStepper activeStep={2}>
          <ProgressStepper.Step step={0} title="Account" />
          <ProgressStepper.Step step={1} title="Billing" />
          <ProgressStepper.Step step={2} title="Shipping" />
          <ProgressStepper.Step step={3} title="Review" />
        </ProgressStepper>
      </div>
      <div className="w-[34rem] max-w-full">
        <ProgressStepper activeStep={2}>
          <ProgressStepper.Step step={0} title="Account" />
          <ProgressStepper.Step step={1} title="Billing" status="error" />
          <ProgressStepper.Step step={2} title="Shipping" />
          <ProgressStepper.Step step={3} title="Review" />
        </ProgressStepper>
      </div>
    </div>
  );
}
