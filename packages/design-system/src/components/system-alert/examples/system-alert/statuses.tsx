/** A system alert speaks for the whole product, so it sits at the top of the page, above everything else. `negative` gets `role="alert"` and is read out at once; every other status is `role="status"`, read when the screen reader is idle. Only `neutral` has no icon. */
import { SystemAlert } from '@wideset/react';

export default function SystemAlertStatuses() {
  return (
    <div className="gap-ws-5 flex w-[30rem] max-w-full flex-col">
      <SystemAlert status="positive">
        <SystemAlert.Message>Your workspace is back online</SystemAlert.Message>
      </SystemAlert>
      <SystemAlert status="negative">
        <SystemAlert.Message>Payment failed for your plan</SystemAlert.Message>
      </SystemAlert>
      <SystemAlert status="notice">
        <SystemAlert.Message>Scheduled maintenance tonight at 22:00</SystemAlert.Message>
      </SystemAlert>
      <SystemAlert status="info">
        <SystemAlert.Message>A new version is ready to install</SystemAlert.Message>
      </SystemAlert>
      <SystemAlert status="neutral">
        <SystemAlert.Message>You are viewing a shared copy</SystemAlert.Message>
      </SystemAlert>
    </div>
  );
}
