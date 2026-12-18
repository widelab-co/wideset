import { FormField, TextInput } from '@wideset/react';

import { playground } from '../lib/playground-kit';

const ERROR = 'Enter an email address like name@company.com.';
const HELPER = 'We send receipts here.';

export default playground({
  from: 'FormFieldProps',
  labels: { variant: 'Layout' },
  content: [
    { key: 'helper', label: 'Helper text', type: 'switch', default: true },
    { key: 'error', label: 'Error', type: 'switch', default: false, group: 'State' },
  ],
  anatomy: () => (
    <FormField className="w-[20rem] max-w-full">
      <FormField.Label>
        Billing email <FormField.LabelSuffix>(optional)</FormField.LabelSuffix>
      </FormField.Label>
      <FormField.Tooltip aria-label="About billing email">
        Use the address that should receive receipts.
      </FormField.Tooltip>
      <FormField.Aside>80 characters max</FormField.Aside>
      <TextInput type="email" placeholder="name@company.com" maxLength={80} />
      <FormField.Description>{HELPER}</FormField.Description>
    </FormField>
  ),
  absent: { FormFieldError: 'Only when invalid' },
  render: (v, { props }) => (
    <FormField
      className={v.variant === 'horizontal' ? 'w-[26rem] max-w-full' : 'w-[20rem] max-w-full'}
      {...props()}
    >
      <FormField.Label>Billing email</FormField.Label>
      <TextInput
        type="email"
        placeholder="name@company.com"
        variant={v.error ? 'danger' : undefined}
      />
      {v.error ? (
        <FormField.Error>{ERROR}</FormField.Error>
      ) : (
        v.helper && <FormField.Description>{HELPER}</FormField.Description>
      )}
    </FormField>
  ),
  code: (v, { attrs }) => {
    const attributes = attrs();
    const input =
      '<TextInput type="email" placeholder="name@company.com"' +
      (v.error ? ' variant="danger"' : '') +
      ' />';
    const message = v.error
      ? '<FormField.Error>' + ERROR + '</FormField.Error>'
      : v.helper && '<FormField.Description>' + HELPER + '</FormField.Description>';
    return [
      '<FormField' + (attributes ? ' ' + attributes : '') + '>',
      '  <FormField.Label>Billing email</FormField.Label>',
      '  ' + input,
      message && '  ' + message,
      '</FormField>',
    ]
      .filter(Boolean)
      .join('\n');
  },
});
