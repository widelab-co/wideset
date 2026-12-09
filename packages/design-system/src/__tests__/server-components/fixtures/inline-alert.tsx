import { InlineAlert, InlineAlertMessage, InlineAlertTitle } from '@wideset/react';

export default function InlineAlertComposed() {
  return (
    <InlineAlert>
      <InlineAlertTitle>Payment failed</InlineAlertTitle>
      <InlineAlertMessage>Check the card details and try again.</InlineAlertMessage>
    </InlineAlert>
  );
}
