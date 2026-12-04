import { InlineAlert } from '@wideset/react';

export default function InlineAlertComposed() {
  return (
    <InlineAlert>
      <InlineAlert.Title>Payment failed</InlineAlert.Title>
      <InlineAlert.Message>Check the card details and try again.</InlineAlert.Message>
    </InlineAlert>
  );
}
