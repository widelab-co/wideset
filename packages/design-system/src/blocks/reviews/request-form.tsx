import { FormField, Select, Textarea } from '@wideset/react';
import { type SyntheticEvent, useState } from 'react';

import type { ReviewRequest } from './data';
import { formatDate } from './format';
import { RequestPreview } from './request-preview';

type RequestFormProps = {
  /** The form's id: the submit button sits in the modal's footer and points at it with `form`. */
  id: string;
  /** The closed deals nobody has been asked about yet. */
  requests: ReviewRequest[];
  /** Called with the chosen deal and the note once a customer is picked. */
  onSend: (request: ReviewRequest, message: string) => void;
};

/**
 * Asking for a review: pick the customer, add a note or not, see what they will get. The customer
 * is the one thing it cannot go without: sending without one says so at the field. Under the
 * field, who the request goes to, so nobody has to open the deal to check.
 */
export function RequestForm({ id, requests, onSend }: RequestFormProps) {
  const [requestId, setRequestId] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string>();
  const request = requests.find((item) => item.id === requestId);

  const send = (event: SyntheticEvent) => {
    event.preventDefault();
    if (request) onSend(request, message.trim());
    else {
      setError('Choose a customer.');
      document.getElementById(`${id}-customer`)?.focus();
    }
  };

  return (
    <form id={id} noValidate onSubmit={send} className="gap-ws-11 flex flex-col">
      <FormField invalid={Boolean(error)}>
        <FormField.Label htmlFor={`${id}-customer`}>Customer</FormField.Label>
        <Select
          id={`${id}-customer`}
          name="customer"
          className="w-full"
          options={requests.map((item) => ({ value: item.id, label: item.customer }))}
          placeholder="Choose a customer"
          required
          value={requestId}
          onValueChange={(value) => {
            setRequestId(value);
            setError(undefined);
          }}
          variant={error ? 'danger' : 'primary'}
        />
        <FormField.Description>
          {request
            ? `Goes to ${request.person}, the contact on ${request.deal}, closed ${formatDate(request.closed)}.`
            : 'Customers with a closed deal and no review yet.'}
        </FormField.Description>
        <FormField.Error>{error}</FormField.Error>
      </FormField>
      <FormField>
        <FormField.Label htmlFor={`${id}-message`}>
          Message <FormField.LabelSuffix>(optional)</FormField.LabelSuffix>
        </FormField.Label>
        <Textarea
          id={`${id}-message`}
          name="message"
          rows={3}
          resize="none"
          placeholder="Add a line of your own"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </FormField>
      <FormField>
        <FormField.Label id={`${id}-preview-label`}>What the customer sees</FormField.Label>
        <FormField.Control role="group" aria-labelledby={`${id}-preview-label`}>
          <RequestPreview message={message} />
        </FormField.Control>
      </FormField>
    </form>
  );
}
