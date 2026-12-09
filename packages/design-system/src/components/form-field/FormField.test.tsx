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
import { FormField } from './FormField';

describe('FormField', () => {
  describe('data-slot', () => {
    it('marks each part with data-slot', () => {
      const { container } = render(
        <FormField label="Billing email" helperText="We send receipts here.">
          <input aria-label="Billing email" />
        </FormField>,
      );
      expect(container.firstChild).toHaveAttribute('data-slot', 'form-field');
      expect(container.querySelector('[data-slot="field-label"]')).toBeInTheDocument();
      expect(screen.getByText('We send receipts here.')).toHaveAttribute(
        'data-slot',
        'helper-text',
      );
    });
  });

  it('renders children and label', () => {
    render(
      <FormField label="My Label">
        <div data-testid="child">Child</div>
      </FormField>,
    );

    expect(screen.getByText('My Label')).toBeInTheDocument();
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('applies custom className on container', () => {
    const { container } = render(
      <FormField label="Label" className="custom-class">
        <div>Child</div>
      </FormField>,
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('applies vertical layout by default', () => {
    const { container, rerender } = render(
      <FormField label="Label">
        <div>Child</div>
      </FormField>,
    );

    expect(container.firstChild).toHaveClass('flex-col');

    rerender(
      <FormField variant="horizontal" label="My Label" helperText="My description">
        <div>Child</div>
      </FormField>,
    );

    expect(container.firstChild).toHaveClass('flex-row');
    expect(container.firstChild).toHaveClass('items-start');
    expect(screen.getByText('My description')).toBeInTheDocument();
  });

  it('renders helper text for error with icon when enabled', () => {
    const { container } = render(
      <FormField label="Label" errorText="Error message">
        <div>Child</div>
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
      <FormField label="Label" helperText="Helper message">
        <div>Child</div>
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
      <FormField label="Label" helperText="Some help">
        <div>Child</div>
      </FormField>,
    );

    const helper = screen.getByText('Some help');
    expect(helper).toBeInTheDocument();
    expect(helper).toHaveClass('text-ws-static-subtle');
  });

  it('prioritizes errorText over helperText when both are provided', () => {
    render(
      <FormField label="Label" errorText="Error message" helperText="Helper message">
        <div>Child</div>
      </FormField>,
    );

    expect(screen.getByText('Error message')).toBeInTheDocument();
    expect(screen.queryByText('Helper message')).not.toBeInTheDocument();
  });

  it('does not render helper text element when no helper-related props provided', () => {
    render(
      <FormField label="Label" helperTextId="helper-id">
        <div>Child</div>
      </FormField>,
    );

    expect(document.querySelector('#helper-id')).not.toBeInTheDocument();
  });

  it('supports changing root WrapperComponent to fieldset', () => {
    const { container } = render(
      <FormField label="Label" WrapperComponent="fieldset">
        <div>Child</div>
      </FormField>,
    );

    expect((container.firstChild as HTMLElement).tagName).toBe('FIELDSET');
  });

  it('renders aside at the end of the label row', () => {
    render(
      <FormField label="Count" aside="5/10">
        <div>Child</div>
      </FormField>,
    );

    expect(screen.getByText('5/10')).toHaveAttribute('data-slot', 'field-label-aside');
  });

  it('renders suffix inside the label', () => {
    render(
      <FormField label="Nickname" htmlFor="nick" suffix="(optional)">
        <input id="nick" />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Nickname (optional)' })).toBeInTheDocument();
  });

  it('renders tooltip as a button next to the label, not inside it', () => {
    render(
      <FormField label="Email" htmlFor="email" tooltip="Help text" tooltipAriaLabel="About email">
        <input id="email" />
      </FormField>,
    );

    const button = screen.getByRole('button', { name: 'About email' });
    expect(button.closest('label')).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeInTheDocument();
  });

  it('keeps the required asterisk out of the accessible name', () => {
    render(
      <FormField label="Email" htmlFor="email" required>
        <input id="email" />
      </FormField>,
    );

    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeInTheDocument();
  });

  it('renders a zero aside', () => {
    const { container } = render(
      <FormField label="Bio" htmlFor="bio" aside={0}>
        <input id="bio" />
      </FormField>,
    );

    expect(container.querySelector('[data-slot="field-label-aside"]')).toHaveTextContent('0');
  });

  it('marks the label row with a data-slot', () => {
    const { container } = render(
      <FormField label="Email" htmlFor="email">
        <input id="email" />
      </FormField>,
    );

    expect(container.querySelector('[data-slot="form-field-label-row"]')).toContainElement(
      screen.getByText('Email'),
    );
  });
});

describe('FormField helper text linking', () => {
  it('describes the control with the helper text', () => {
    render(
      <FormField label="Email" htmlFor="email" helperText="We send receipts here.">
        <input id="email" />
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAccessibleDescription('We send receipts here.');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('describes the control with the error text and marks it invalid', () => {
    render(
      <FormField label="Email" htmlFor="email" helperText="Hint" errorText="Enter an email.">
        <input id="email" />
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAccessibleDescription('Enter an email.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('marks the control invalid while an error shows, even if it sets aria-invalid={false}', () => {
    render(
      <FormField label="Email" htmlFor="email" errorText="Enter an email.">
        <TextInput id="email" aria-invalid={false} />
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('aria-invalid', 'true');
  });

  it('marks the control invalid while an error shows, even if it sets aria-invalid={false} (native input)', () => {
    render(
      <FormField label="Email" htmlFor="email" errorText="Enter an email.">
        <input id="email" aria-invalid={false} />
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('aria-invalid', 'true');
  });

  it('links the error text to the input of a composed TextInput', () => {
    render(
      <FormField label="Email" htmlFor="email" errorText="Enter an email.">
        <TextInput>
          <TextInput.Input id="email" />
        </TextInput>
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAccessibleDescription('Enter an email.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it("keeps the control's own aria-describedby and uses helperTextId", () => {
    render(
      <>
        <span id="extra">Extra</span>
        <FormField label="Email" htmlFor="email" helperText="Hint" helperTextId="email-hint">
          <TextInput id="email" aria-describedby="extra" />
        </FormField>
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'aria-describedby',
      'extra email-hint',
    );
  });

  it("keeps a native input's own aria-describedby and uses helperTextId", () => {
    render(
      <>
        <span id="extra">Extra</span>
        <FormField label="Email" htmlFor="email" helperText="Hint" helperTextId="email-hint">
          <input id="email" aria-describedby="extra" />
        </FormField>
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'aria-describedby',
      'extra email-hint',
    );
  });

  it('does not repeat helperTextId the control already points at', () => {
    render(
      <FormField label="Email" htmlFor="email" helperText="Hint" helperTextId="email-hint">
        <TextInput id="email" aria-describedby="email-hint" />
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'aria-describedby',
      'email-hint',
    );
  });

  it('does not repeat helperTextId the control already points at (native input)', () => {
    render(
      <FormField label="Email" htmlFor="email" helperText="Hint" helperTextId="email-hint">
        <input id="email" aria-describedby="email-hint" />
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'aria-describedby',
      'email-hint',
    );
  });

  it('leaves the control alone without helper or error text', () => {
    render(
      <FormField label="Email" htmlFor="email">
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
      <FormField label="Field" htmlFor="control" errorText="Fix this." helperTextId="field-hint">
        {control}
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
      <FormField label="Plans" errorText="Pick one." helperTextId="plans-hint">
        <CheckboxGroup aria-label="Plans">
          <Checkbox label="Basic" />
          <Checkbox label="Pro" />
        </CheckboxGroup>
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
      <FormField label="Plan" errorText="Pick one." helperTextId="plan-hint">
        <RadioButtonGroup aria-label="Plan">
          <RadioButton value="basic" label="Basic" />
          <RadioButton value="pro" label="Pro" />
        </RadioButtonGroup>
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
      <FormField label="Owner" errorText="Pick an owner." helperTextId="owner-hint">
        {renderOverlay(<TextInput aria-label="Search people" />)}
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Search people', hidden: true });
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(input).not.toHaveAttribute('aria-invalid');
  });
});

describe('FormField with a plain element around a control', () => {
  it('links the element, not the control inside it', () => {
    render(
      <FormField label="Email" errorText="Enter an email." helperTextId="email-hint">
        <div data-testid="wrapper">
          <TextInput aria-label="Email" />
        </div>
      </FormField>,
    );
    expect(screen.getByTestId('wrapper')).toHaveAttribute('aria-describedby', 'email-hint');
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(input).not.toHaveAttribute('aria-invalid');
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
    const { rerender } = render(<FormField label="Email">{child}</FormField>);
    const input = screen.getByRole('textbox', { name: 'Email' });
    await user.type(input, 'ann@');

    rerender(
      <FormField label="Email" errorText="Enter an email.">
        {child}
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
      <FormField label="Label" helperText="Help">
        <div>Child</div>
      </FormField>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot for horizontal variant', () => {
    const { container } = render(
      <FormField variant="horizontal" label="Label" helperText="Description">
        <div>Child</div>
      </FormField>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot with fieldset', () => {
    const { container } = render(
      <FormField WrapperComponent="fieldset" label="Label">
        <div>Child</div>
      </FormField>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot with error and icon', () => {
    const { container } = render(
      <FormField label="Email" errorText="Invalid email">
        <div>Child</div>
      </FormField>,
    );

    expect(container.firstChild).toMatchSnapshot();
  });
});

describe('FormField error announcement', () => {
  it('inserts a new alert when helper text turns into an error', () => {
    const { rerender } = render(
      <FormField label="Email" helperText="We never share it.">
        <div>Child</div>
      </FormField>,
    );
    const helper = screen.getByText('We never share it.');

    rerender(
      <FormField label="Email" helperText="We never share it." errorText="Enter an email.">
        <div>Child</div>
      </FormField>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Enter an email.');
    expect(helper).not.toBeInTheDocument();
  });
});

describe('FormField self-labelled controls', () => {
  it.each([null, undefined, false, ''])('omits an empty vertical label row for %s', (label) => {
    const { container } = render(
      <FormField label={label}>
        <input aria-label="Billing email" />
      </FormField>,
    );

    expect(container.querySelector('[data-slot="form-field-label-row"]')).toBeNull();
    expect(container.firstChild?.firstChild).toHaveAttribute('data-slot', 'form-field-content');
  });

  it('preserves the horizontal label column for alignment', () => {
    const { container } = render(
      <FormField variant="horizontal" label={null}>
        <input aria-label="Billing email" />
      </FormField>,
    );

    expect(container.querySelector('[data-slot="form-field-label-row"]')).toBeNull();
    expect(container.querySelector('[data-slot="form-field-label-content"]')).toBeEmptyDOMElement();
  });

  it('links the horizontal helper text to a self-labelled control', () => {
    render(
      <FormField variant="horizontal" label={null} helperText="We send receipts here.">
        <input aria-label="Billing email" />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Billing email' })).toHaveAccessibleDescription(
      'We send receipts here.',
    );
  });

  it('keeps the aside when the label is absent', () => {
    render(
      <FormField label={null} aside={0}>
        <input aria-label="Billing email" />
      </FormField>,
    );

    expect(screen.getByText('0')).toHaveAttribute('data-slot', 'field-label-aside');
  });
});

describe('FormField custom gap', () => {
  it('lets a gap class from the caller replace the field gap around a radio group', () => {
    const { container } = render(
      <FormField label="Payment method" className="gap-0">
        <RadioButton.Group aria-label="Payment method">
          <RadioButton value="card" label="Card" />
        </RadioButton.Group>
      </FormField>,
    );

    expect(container.firstChild).toHaveClass('gap-0');
    expect(container.firstChild).not.toHaveClass('gap-(--form-field-gap)');
  });
});
