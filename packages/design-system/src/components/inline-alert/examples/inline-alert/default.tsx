/** The playground's stage: one alert with a title, a message and an action, its props set from the rail. */
import { InlineAlert, type InlineAlertProps } from '@wideset/react';

export default function InlineAlertDefault(props: InlineAlertProps) {
  return (
    <InlineAlert className="w-[30rem] max-w-full" {...props}>
      <InlineAlert.Title>New billing cycle</InlineAlert.Title>
      <InlineAlert.Message>Invoices are now issued on the 1st.</InlineAlert.Message>
      <InlineAlert.Action>Details</InlineAlert.Action>
    </InlineAlert>
  );
}
