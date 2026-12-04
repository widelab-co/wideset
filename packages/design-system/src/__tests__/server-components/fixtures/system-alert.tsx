import { SystemAlert } from '@wideset/react';

export default function SystemAlertComposed() {
  return (
    <SystemAlert>
      <SystemAlert.Message>Scheduled maintenance tonight at 22:00.</SystemAlert.Message>
      <SystemAlert.Action onClick={() => undefined}>Details</SystemAlert.Action>
    </SystemAlert>
  );
}
