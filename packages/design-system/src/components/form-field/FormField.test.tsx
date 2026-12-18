import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type * as React from 'react';
import { describe, expect, it } from 'vitest';

import { Checkbox } from '../checkbox/Checkbox';
import { CheckboxGroup } from '../checkbox/CheckboxGroup';
import { ComboBox } from '../combo-box/ComboBox';
import { DatePicker } from '../datepicker/DatePicker';
import { DropdownMenu } from '../dropdown/DropdownMenu';
import { Modal } from '../modal/Modal';
import { Popup } from '../popup/Popup';
import { RadioButton } from '../radio-button/RadioButton';
import { RadioButtonGroup } from '../radio-button/RadioButtonGroup';
import { SegmentedControl } from '../segmented-control/SegmentedControl';
import { Select } from '../select/Select';
import { Sidepanel } from '../sidepanel/Sidepanel';
import { Slider } from '../slider/Slider';
import { StatusModal } from '../status-modal/StatusModal';
import { Switch } from '../switch/Switch';
import { TextInput } from '../text-input/TextInput';
import { Textarea } from '../textarea/Textarea';
import { FormField, FormFieldDescription, FormFieldLabel } from './FormField';

describe('FormField', () => {
  describe('data-slot', () => {
    it('marks each part with data-slot', () => {
      const { container } = render(
        <FormField>
          <FormField.Label>Billing email</FormField.Label>
          <input aria-label="Billing email" />
          <FormField.Description>We send receipts here.</FormField.Description>
        </FormField>,
      );
      expect(container.firstChild).toHaveAttribute('data-slot', 'form-field');
      expect(container.querySelector('[data-slot="form-field-label"]')).toBeInTheDocument();
      expect(screen.getByText('We send receipts here.')).toHaveAttribute(
        'data-slot',
        'form-field-description',
      );
    });
  });

  it('renders children and label', () => {
    render(
      <FormField>
        <FormField.Label>My Label</FormField.Label>
        <div data-testid="child">Child</div>
      </FormField>,
    );

    expect(screen.getByText('My Label')).toBeInTheDocument();
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('applies custom className on container', () => {
    const { container } = render(
      <FormField className="custom-class">
        <FormField.Label>Label</FormField.Label>
        <div>Child</div>
      </FormField>,
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('applies vertical layout by default', () => {
    const { container, rerender } = render(
      <FormField>
        <FormField.Label>Label</FormField.Label>
        <div>Child</div>
      </FormField>,
    );

    expect(container.firstChild).toHaveClass('grid-cols-[auto_auto_minmax(0,1fr)]');

    rerender(
      <FormField variant="horizontal">
        <FormField.Label>My Label</FormField.Label>
        <div>Child</div>
        <FormField.Description>My description</FormField.Description>
      </FormField>,
    );

    expect(container.firstChild).toHaveClass('grid-rows-[auto_minmax(0,1fr)]');
    expect(container.firstChild).toHaveClass('items-start');
    expect(screen.getByText('My description')).toBeInTheDocument();
  });

  it('renders helper text for error with icon when enabled', () => {
    const { container } = render(
      <FormField>
        <FormField.Label>Label</FormField.Label>
        <div>Child</div>
        <FormField.Error>Error message</FormField.Error>
      </FormField>,
    );

    const helper = screen.getByText('Error message');
    expect(helper).toBeInTheDocument();
    expect(helper).toHaveClass('text-ws-semantic-negative');
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('renders helper text in default state without icon', () => {
    const { container } = render(
      <FormField>
        <FormField.Label>Label</FormField.Label>
        <div>Child</div>
        <FormField.Description>Helper message</FormField.Description>
      </FormField>,
    );

    const helper = screen.getByText('Helper message');
    expect(helper).toBeInTheDocument();
    expect(helper).toHaveClass('text-ws-static-subtle');
    const svg = container.querySelector('svg');
    expect(svg).not.toBeInTheDocument();
  });

  it('renders default helper text', () => {
    render(
      <FormField>
        <FormField.Label>Label</FormField.Label>
        <div>Child</div>
        <FormField.Description>Some help</FormField.Description>
      </FormField>,
    );

    const helper = screen.getByText('Some help');
    expect(helper).toBeInTheDocument();
    expect(helper).toHaveClass('text-ws-static-subtle');
  });

  it('shows the error when both an error and a description are provided', () => {
    render(
      <FormField>
        <FormField.Label>Label</FormField.Label>
        <div>Child</div>
        <FormField.Description>Helper message</FormField.Description>
        <FormField.Error>Error message</FormField.Error>
      </FormField>,
    );

    expect(screen.getByText('Error message')).toBeInTheDocument();
    expect(screen.queryByText('Helper message')).not.toBeInTheDocument();
  });

  it('does not render an empty description', () => {
    render(
      <FormField>
        <FormField.Label>Label</FormField.Label>
        <div>Child</div>
        <FormField.Description id="helper-id" />
      </FormField>,
    );

    expect(document.querySelector('#helper-id')).not.toBeInTheDocument();
  });

  it('supports changing root WrapperComponent to fieldset', () => {
    const { container } = render(
      <FormField WrapperComponent="fieldset">
        <FormField.Label>Label</FormField.Label>
        <div>Child</div>
      </FormField>,
    );

    expect((container.firstChild as HTMLElement).tagName).toBe('FIELDSET');
  });

  it('marks the aside for placement in the label row', () => {
    render(
      <FormField>
        <FormField.Label>Count</FormField.Label>
        <FormField.Aside>5/10</FormField.Aside>
        <div>Child</div>
      </FormField>,
    );

    expect(screen.getByText('5/10')).toHaveAttribute('data-slot', 'form-field-aside');
  });

  it('renders suffix inside the label', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="nick">
          Nickname <FormField.LabelSuffix>(optional)</FormField.LabelSuffix>
        </FormField.Label>
        <input id="nick" />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Nickname (optional)' })).toBeInTheDocument();
  });

  it('renders tooltip as a button next to the label, not inside it', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <FormField.Tooltip aria-label="About email">Help text</FormField.Tooltip>
        <input id="email" />
      </FormField>,
    );

    const button = screen.getByRole('button', { name: 'About email' });
    expect(button.closest('label')).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeInTheDocument();
  });

  it('keeps the required asterisk out of the accessible name', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="email" required>
          Email
        </FormField.Label>
        <input id="email" />
      </FormField>,
    );

    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeInTheDocument();
  });

  it('renders a zero aside', () => {
    const { container } = render(
      <FormField>
        <FormField.Label htmlFor="bio">Bio</FormField.Label>
        <FormField.Aside>{0}</FormField.Aside>
        <input id="bio" />
      </FormField>,
    );

    expect(container.querySelector('[data-slot="form-field-aside"]')).toHaveTextContent('0');
  });

  it('places the label directly in the field grid', () => {
    const { container } = render(
      <FormField>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <input id="email" />
      </FormField>,
    );

    expect(screen.getByText('Email').parentElement).toBe(container.firstChild);
  });
});

describe('FormField helper text linking', () => {
  it('describes the control with the helper text', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <TextInput id="email" />
        <FormField.Description>We send receipts here.</FormField.Description>
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAccessibleDescription('We send receipts here.');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('describes the control with the error text and marks it invalid', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <TextInput id="email" />
        <FormField.Error>Enter an email.</FormField.Error>
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAccessibleDescription('Enter an email.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('marks the control invalid while an error shows, even if it sets aria-invalid={false}', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <TextInput id="email" aria-invalid={false} />
        <FormField.Error>Enter an email.</FormField.Error>
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('aria-invalid', 'true');
  });

  it('supports an explicit error association for a native input', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <input id="email" aria-invalid aria-describedby="email-error" />
        <FormField.Error id="email-error">Enter an email.</FormField.Error>
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAccessibleDescription('Enter an email.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('links the error text to the input of a composed TextInput', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <TextInput>
          <TextInput.Input id="email" />
        </TextInput>
        <FormField.Error>Enter an email.</FormField.Error>
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAccessibleDescription('Enter an email.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it("keeps the control's own aria-describedby and adds the description ID", () => {
    render(
      <>
        <span id="extra">Extra</span>
        <FormField>
          <FormField.Label htmlFor="email">Email</FormField.Label>
          <TextInput id="email" aria-describedby="extra" />
          <FormField.Description id="email-hint">Hint</FormField.Description>
        </FormField>
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'aria-describedby',
      'extra email-hint',
    );
  });

  it('keeps the native input’s explicit aria-describedby', () => {
    render(
      <>
        <span id="extra">Extra</span>
        <FormField>
          <FormField.Label htmlFor="email">Email</FormField.Label>
          <input id="email" aria-describedby="extra" />
          <FormField.Description id="email-hint">Hint</FormField.Description>
        </FormField>
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'aria-describedby',
      'extra',
    );
  });

  it('does not repeat the description ID the control already points at', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <TextInput id="email" aria-describedby="email-hint" />
        <FormField.Description id="email-hint">Hint</FormField.Description>
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'aria-describedby',
      'email-hint',
    );
  });

  it('supports an explicit description association for a native input', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <input id="email" aria-describedby="email-hint" />
        <FormField.Description id="email-hint">Hint</FormField.Description>
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAccessibleDescription('Hint');
  });

  it('leaves the control alone without helper or error text', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <input id="email" />
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).not.toHaveAttribute('aria-describedby');
  });
});

const options = [
  { value: 'pl', label: 'Poland' },
  { value: 'de', label: 'Germany' },
];

const controls: [string, () => React.ReactElement, () => HTMLElement][] = [
  ['TextInput', () => <TextInput id="control" />, () => screen.getByRole('textbox')],
  ['Textarea', () => <Textarea id="control" />, () => screen.getByRole('textbox')],
  ['Select', () => <Select id="control" options={options} />, () => screen.getByRole('combobox')],
  [
    'ComboBox',
    () => <ComboBox id="control" options={options} />,
    () => screen.getByRole('combobox'),
  ],
  ['DatePicker', () => <DatePicker id="control" />, () => screen.getByRole('button')],
  ['Checkbox', () => <Checkbox id="control" />, () => screen.getByRole('checkbox')],
  ['Switch', () => <Switch id="control" />, () => screen.getByRole('switch')],
  ['Slider', () => <Slider aria-label="Volume" />, () => screen.getByRole('slider')],
  [
    'CheckboxGroup',
    () => (
      <CheckboxGroup aria-label="Plans">
        <Checkbox label="Basic" />
      </CheckboxGroup>
    ),
    () => screen.getByRole('group', { name: 'Plans' }),
  ],
  [
    'RadioButtonGroup',
    () => (
      <RadioButtonGroup aria-label="Plan">
        <RadioButton value="basic" label="Basic" />
      </RadioButtonGroup>
    ),
    () => screen.getByRole('radiogroup'),
  ],
  [
    'SegmentedControl',
    () => (
      <SegmentedControl aria-label="View" defaultValue="list">
        <SegmentedControl.Item value="list">List</SegmentedControl.Item>
      </SegmentedControl>
    ),
    () => screen.getByRole('radiogroup'),
  ],
];

describe.each(controls)('FormField with %s', (_name, renderControl, getControl) => {
  const Wrapped = () => renderControl();

  const linking = (control: React.ReactElement) => {
    const { unmount } = render(
      <FormField>
        <FormField.Label htmlFor="control">Field</FormField.Label>
        {control}
        <FormField.Error id="field-hint">Fix this.</FormField.Error>
      </FormField>,
    );
    const element = getControl();
    const result = {
      describedBy: element.getAttribute('aria-describedby')?.split(' '),
      invalid: element.getAttribute('aria-invalid'),
    };
    unmount();
    return result;
  };

  it('links the error text when given directly', () => {
    const { describedBy, invalid } = linking(renderControl());
    expect(describedBy).toContain('field-hint');
    expect(invalid).toBe('true');
  });

  it('links the same way when wrapped in a component that does not forward props', () => {
    expect(linking(<Wrapped />)).toEqual(linking(renderControl()));
  });
});

describe('FormField with nested controls', () => {
  it('links a checkbox group, not each checkbox in it', () => {
    render(
      <FormField>
        <FormField.Label>Plans</FormField.Label>
        <CheckboxGroup aria-label="Plans">
          <Checkbox label="Basic" />
          <Checkbox label="Pro" />
        </CheckboxGroup>
        <FormField.Error id="plans-hint">Pick one.</FormField.Error>
      </FormField>,
    );
    expect(screen.getByRole('group', { name: 'Plans' })).toHaveAttribute(
      'aria-describedby',
      'plans-hint',
    );
    for (const checkbox of screen.getAllByRole('checkbox')) {
      expect(checkbox).not.toHaveAttribute('aria-describedby');
      expect(checkbox).not.toHaveAttribute('aria-invalid');
    }
  });

  it('links a radio group, not each radio in it', () => {
    render(
      <FormField>
        <FormField.Label>Plan</FormField.Label>
        <RadioButtonGroup aria-label="Plan">
          <RadioButton value="basic" label="Basic" />
          <RadioButton value="pro" label="Pro" />
        </RadioButtonGroup>
        <FormField.Error id="plan-hint">Pick one.</FormField.Error>
      </FormField>,
    );
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-describedby', 'plan-hint');
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).not.toHaveAttribute('aria-describedby');
    }
  });
});

const overlays: [string, (control: React.ReactElement) => React.ReactElement][] = [
  [
    'Popup',
    (control) => (
      <Popup open>
        <Popup.Trigger>Open</Popup.Trigger>
        <Popup.Container>{control}</Popup.Container>
      </Popup>
    ),
  ],
  [
    'Modal',
    (control) => (
      <Modal open>
        <Modal.Trigger>Open</Modal.Trigger>
        <Modal.Content>
          <Modal.Title>Title</Modal.Title>
          {control}
        </Modal.Content>
      </Modal>
    ),
  ],
  [
    'StatusModal',
    (control) => (
      <StatusModal open>
        <StatusModal.Trigger>Open</StatusModal.Trigger>
        <StatusModal.Content>
          <StatusModal.Title>Title</StatusModal.Title>
          {control}
        </StatusModal.Content>
      </StatusModal>
    ),
  ],
  [
    'Sidepanel',
    (control) => (
      <Sidepanel open>
        <Sidepanel.Trigger>Open</Sidepanel.Trigger>
        <Sidepanel.Panel>
          <Sidepanel.Title>Title</Sidepanel.Title>
          {control}
        </Sidepanel.Panel>
      </Sidepanel>
    ),
  ],
  [
    'DropdownMenu',
    (control) => (
      <DropdownMenu open>
        <DropdownMenu.Trigger>Open</DropdownMenu.Trigger>
        <DropdownMenu.Content>{control}</DropdownMenu.Content>
      </DropdownMenu>
    ),
  ],
];

describe.each(overlays)('FormField with a %s opened from it', (_name, renderOverlay) => {
  it('does not link a control inside it', () => {
    render(
      <FormField>
        <FormField.Label>Owner</FormField.Label>
        {renderOverlay(<TextInput aria-label="Search people" />)}
        <FormField.Error id="owner-hint">Pick an owner.</FormField.Error>
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Search people', hidden: true });
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(input).not.toHaveAttribute('aria-invalid');
  });
});

describe('FormField with a plain element around a control', () => {
  it('links the control through a native wrapper', () => {
    render(
      <FormField>
        <FormField.Label>Email</FormField.Label>
        <div data-testid="wrapper">
          <TextInput aria-label="Email" />
        </div>
        <FormField.Error id="email-hint">Enter an email.</FormField.Error>
      </FormField>,
    );
    expect(screen.getByTestId('wrapper')).not.toHaveAttribute('aria-describedby');
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAccessibleDescription('Enter an email.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('FormField keeps the control mounted', () => {
  it.each([
    ['a native input', <input key="input" aria-label="Email" />],
    [
      'a plain element around a TextInput',
      <div key="wrapper">
        <TextInput aria-label="Email" />
      </div>,
    ],
  ])('keeps the value and focus of %s when an error appears', async (_, child) => {
    const user = userEvent.setup();
    const { rerender } = render(
      <FormField>
        <FormField.Label>Email</FormField.Label>
        {child}
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    await user.type(input, 'ann@');

    rerender(
      <FormField>
        <FormField.Label>Email</FormField.Label>
        {child}
        <FormField.Error>Enter an email.</FormField.Error>
      </FormField>,
    );

    const after = screen.getByRole('textbox', { name: 'Email' });
    expect(after).toBe(input);
    expect(after).toHaveValue('ann@');
    expect(after).toHaveFocus();
  });
});

describe('FormField Snapshots', () => {
  it('matches snapshot for default form field', () => {
    const { container } = render(
      <FormField>
        <FormField.Label>Label</FormField.Label>
        <div>Child</div>
        <FormField.Description>Help</FormField.Description>
      </FormField>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot for horizontal variant', () => {
    const { container } = render(
      <FormField variant="horizontal">
        <FormField.Label>Label</FormField.Label>
        <div>Child</div>
        <FormField.Description>Description</FormField.Description>
      </FormField>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot with fieldset', () => {
    const { container } = render(
      <FormField WrapperComponent="fieldset">
        <FormField.Label>Label</FormField.Label>
        <div>Child</div>
      </FormField>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot with error and icon', () => {
    const { container } = render(
      <FormField>
        <FormField.Label>Email</FormField.Label>
        <div>Child</div>
        <FormField.Error>Invalid email</FormField.Error>
      </FormField>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });
});

describe('FormField error announcement', () => {
  it('inserts a new alert when helper text turns into an error', () => {
    const { rerender } = render(
      <FormField>
        <FormField.Label>Email</FormField.Label>
        <div>Child</div>
        <FormField.Description>We never share it.</FormField.Description>
      </FormField>,
    );
    const helper = screen.getByText('We never share it.');

    rerender(
      <FormField>
        <FormField.Label>Email</FormField.Label>
        <div>Child</div>
        <FormField.Error>Enter an email.</FormField.Error>
      </FormField>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Enter an email.');
    expect(helper).not.toBeInTheDocument();
  });
});

describe('FormField self-labelled controls', () => {
  it('places a self-labelled control directly in the grid', () => {
    const { container } = render(
      <FormField>
        <input aria-label="Billing email" />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Billing email' }).parentElement).toBe(
      container.firstChild,
    );
  });

  it('preserves the horizontal label column for alignment', () => {
    const { container } = render(
      <FormField variant="horizontal">
        <input aria-label="Billing email" />
      </FormField>,
    );

    expect(container.querySelector('[data-slot="form-field-label"]')).toBeNull();
    expect(container.firstChild).toHaveClass('grid-rows-[auto_minmax(0,1fr)]');
  });

  it('links the horizontal helper text to a self-labelled control', () => {
    render(
      <FormField variant="horizontal">
        <TextInput aria-label="Billing email" />
        <FormField.Description>We send receipts here.</FormField.Description>
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Billing email' })).toHaveAccessibleDescription(
      'We send receipts here.',
    );
  });

  it('keeps the aside when the label is absent', () => {
    render(
      <FormField>
        <FormField.Aside>{0}</FormField.Aside>
        <input aria-label="Billing email" />
      </FormField>,
    );

    expect(screen.getByText('0')).toHaveAttribute('data-slot', 'form-field-aside');
  });
});

describe('FormField custom gap', () => {
  it('lets a gap class from the caller replace the field gap around a radio group', () => {
    const { container } = render(
      <FormField className="gap-0">
        <FormField.Label>Payment method</FormField.Label>
        <RadioButton.Group aria-label="Payment method">
          <RadioButton value="card" label="Card" />
        </RadioButton.Group>
      </FormField>,
    );

    expect(container.firstChild).toHaveClass('gap-0');
    expect(container.firstChild).not.toHaveClass('gap-(--form-field-gap)');
  });
});

describe('FormField TextInput label', () => {
  it('associates the label and focuses the input without explicit IDs', async () => {
    const user = userEvent.setup();
    render(
      <FormField>
        <FormField.Label>Billing email</FormField.Label>
        <TextInput />
      </FormField>,
    );

    const input = screen.getByRole('textbox', { name: 'Billing email' });
    await user.click(screen.getByText('Billing email'));
    expect(input).toHaveFocus();
  });

  it('links to the explicitly assigned ID on a wrapped and composed input', () => {
    const BillingInput = () => (
      <TextInput id="billing-root">
        <TextInput.Input id="billing-input" />
      </TextInput>
    );
    render(
      <FormField>
        <FormField.Label>Billing email</FormField.Label>
        <BillingInput />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Billing email' })).toHaveAttribute(
      'id',
      'billing-input',
    );
  });

  it('uses the supplied htmlFor as the input ID when the input has no ID', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="billing-email">Billing email</FormField.Label>
        <TextInput />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Billing email' })).toHaveAttribute(
      'id',
      'billing-email',
    );
  });

  it('gives two fields distinct input IDs', () => {
    render(
      <>
        <FormField>
          <FormField.Label>Billing email</FormField.Label>
          <TextInput />
        </FormField>
        <FormField>
          <FormField.Label>Shipping email</FormField.Label>
          <TextInput />
        </FormField>
      </>,
    );

    const billing = screen.getByRole('textbox', { name: 'Billing email' });
    const shipping = screen.getByRole('textbox', { name: 'Shipping email' });
    expect(billing.id).not.toBe(shipping.id);
  });
});

describe('FormField composition', () => {
  it('associates a wrapped label, including its suffix, with the input', async () => {
    const user = userEvent.setup();
    const Label = () => (
      <FormFieldLabel>
        Work email <FormField.LabelSuffix>(optional)</FormField.LabelSuffix>
      </FormFieldLabel>
    );
    render(
      <FormField variant="horizontal">
        <Label />
        <FormField.Tooltip aria-label="Why we ask">
          We use it for workspace updates.
        </FormField.Tooltip>
        <FormField.Aside>80 characters max</FormField.Aside>
        <TextInput />
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Work email (optional)' });
    await user.click(screen.getByText('Work email'));
    expect(input).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Why we ask' }).closest('label')).toBeNull();
    expect(screen.getByText('80 characters max')).toHaveAttribute('data-slot', 'form-field-aside');
  });

  it('uses the supplied label target as the ID of an input without its own ID', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="work-email">Work email</FormField.Label>
        <TextInput />
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Work email' })).toHaveAttribute('id', 'work-email');
  });

  it('switches the accessible description and invalid state when an error appears and clears', () => {
    const Hint = () => (
      <FormFieldDescription id="email-hint">Use your company email.</FormFieldDescription>
    );
    const Field = ({ error }: { error?: string }) => (
      <FormField>
        <FormField.Label>Work email</FormField.Label>
        <TextInput />
        <Hint />
        {error && <FormField.Error>{error}</FormField.Error>}
      </FormField>
    );
    const { rerender } = render(<Field />);
    const input = screen.getByRole('textbox', { name: 'Work email' });
    expect(input).toHaveAttribute('aria-describedby', 'email-hint');

    rerender(<Field error="Enter a valid email address." />);
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.');
    expect(input).toHaveAccessibleDescription('Enter a valid email address.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByText('Use your company email.')).toBeNull();

    rerender(<Field />);
    expect(input).toHaveAccessibleDescription('Use your company email.');
    expect(input).not.toHaveAttribute('aria-invalid');
  });
});
