import { SystemAlert, SystemAlertAction, SystemAlertMessage } from '@wideset/react';

export default function SystemAlertComposed() {
  return (
    <SystemAlert>
      <SystemAlertMessage>Scheduled maintenance tonight at 22:00.</SystemAlertMessage>
      <SystemAlertAction onClick={() => undefined}>Details</SystemAlertAction>
    </SystemAlert>
  );
}
