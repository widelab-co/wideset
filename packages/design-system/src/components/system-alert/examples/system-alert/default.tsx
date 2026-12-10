/** The playground's stage: one alert with a message and an action, its props set from the rail. */
import { SystemAlert, type SystemAlertProps } from '@wideset/react';

export default function SystemAlertDefault(props: SystemAlertProps) {
  return (
    <div className="w-[26rem] max-w-full">
      <SystemAlert {...props}>
        <SystemAlert.Message>A new version is ready to install</SystemAlert.Message>
        <SystemAlert.Action>Update</SystemAlert.Action>
      </SystemAlert>
    </div>
  );
}
