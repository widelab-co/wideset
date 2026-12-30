import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type * as React from 'react';
import { createRef, lazy, Suspense, use } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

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

    it('marks every part with data-slot', () => {
      const field = (invalid: boolean) => (
        <FormField invalid={invalid}>
          <FormField.Label>
            Work email <FormField.LabelSuffix>(optional)</FormField.LabelSuffix>
          </FormField.Label>
          <FormField.Tooltip aria-label="About work email">Help</FormField.Tooltip>
          <FormField.Aside>80 characters max</FormField.Aside>
          <TextInput />
          <FormField.Description>Use your company email.</FormField.Description>
          <FormField.Error>Enter an email.</FormField.Error>
        </FormField>
      );
      const { container, rerender } = render(field(false));
      expect(container.querySelector('label')).toHaveAttribute('data-slot', 'form-field-label');
      expect(screen.getByText('(optional)')).toHaveAttribute(
        'data-slot',
        'form-field-label-suffix',
      );
      expect(screen.getByRole('button', { name: 'About work email' })).toHaveAttribute(
        'data-slot',
        'form-field-tooltip',
      );
      expect(screen.getByText('80 characters max')).toHaveAttribute(
        'data-slot',
        'form-field-aside',
      );
      expect(screen.getByText('Use your company email.')).toHaveAttribute(
        'data-slot',
        'form-field-description',
      );

      rerender(field(true));
      expect(screen.getByText('Enter an email.')).toHaveAttribute('data-slot', 'form-field-error');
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

    expect(container.firstChild).toHaveClass(
      'grid-cols-[minmax(0,max-content)_auto_minmax(0,1fr)]',
    );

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
      <FormField invalid>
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

  it('shows the error in place of the description while invalid', () => {
    render(
      <FormField invalid>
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
        <FormField.Description />
      </FormField>,
    );

    expect(document.querySelector('[data-slot="form-field-description"]')).not.toBeInTheDocument();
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

  it('renders the error only while the field is invalid', () => {
    render(
      <FormField>
        <FormField.Label>Label</FormField.Label>
        <div>Child</div>
        <FormField.Description>Helper message</FormField.Description>
        <FormField.Error>Error message</FormField.Error>
      </FormField>,
    );

    expect(screen.getByText('Helper message')).toBeInTheDocument();
    expect(screen.queryByText('Error message')).not.toBeInTheDocument();
  });

  describe('rest props', () => {
    type Rest = { className: string; 'data-testid': string; 'aria-details': string };
    const rest: Rest = { className: 'custom-part', 'data-testid': 'part', 'aria-details': 'extra' };

    it.each<[string, (props: Rest) => React.ReactElement]>([
      ['Label', (props) => <FormField.Label {...props}>Email</FormField.Label>],
      [
        'LabelSuffix',
        (props) => (
          <FormField.Label>
            Email <FormField.LabelSuffix {...props}>(optional)</FormField.LabelSuffix>
          </FormField.Label>
        ),
      ],
      [
        'Tooltip',
        (props) => (
          <FormField.Tooltip aria-label="About email" {...props}>
            Help
          </FormField.Tooltip>
        ),
      ],
      ['Aside', (props) => <FormField.Aside {...props}>5/10</FormField.Aside>],
      ['Description', (props) => <FormField.Description {...props}>Help</FormField.Description>],
      ['Error', (props) => <FormField.Error {...props}>Fix this.</FormField.Error>],
      ['Control', (props) => <FormField.Control {...props}>Custom content</FormField.Control>],
    ])('passes className, data-* and aria-* to %s', (name, renderPart) => {
      render(<FormField invalid={name === 'Error'}>{renderPart(rest)}</FormField>);

      const part = screen.getByTestId('part');
      expect(part).toHaveClass('custom-part');
      expect(part).toHaveAttribute('aria-details', 'extra');
    });

    it('passes data-* and aria-* to the root', () => {
      render(
        <FormField data-testid="field" aria-details="extra">
          <FormField.Label>Email</FormField.Label>
          <TextInput />
        </FormField>,
      );

      expect(screen.getByTestId('field')).toHaveAttribute('aria-details', 'extra');
      expect(screen.getByTestId('field')).toHaveAttribute('data-slot', 'form-field');
    });
  });

  describe('ref', () => {
    it.each(['div', 'fieldset'] as const)('passes the ref to the root %s', (WrapperComponent) => {
      const ref = createRef<HTMLDivElement | HTMLFieldSetElement>();
      const { container } = render(
        <FormField ref={ref} WrapperComponent={WrapperComponent}>
          <FormField.Label>Email</FormField.Label>
        </FormField>,
      );

      expect(ref.current).toBe(container.firstChild);
    });

    it.each<[string, (ref: React.Ref<HTMLElement>) => React.ReactElement, string]>([
      [
        'Label',
        (ref) => <FormField.Label ref={ref as React.Ref<HTMLLabelElement>}>Email</FormField.Label>,
        'form-field-label',
      ],
      [
        'LabelSuffix',
        (ref) => (
          <FormField.Label>
            Email <FormField.LabelSuffix ref={ref}>(optional)</FormField.LabelSuffix>
          </FormField.Label>
        ),
        'form-field-label-suffix',
      ],
      [
        'Tooltip',
        (ref) => (
          <FormField.Tooltip ref={ref as React.Ref<HTMLButtonElement>} aria-label="About email">
            Help
          </FormField.Tooltip>
        ),
        'form-field-tooltip',
      ],
      [
        'Aside',
        (ref) => <FormField.Aside ref={ref as React.Ref<HTMLDivElement>}>5/10</FormField.Aside>,
        'form-field-aside',
      ],
      [
        'Description',
        (ref) => <FormField.Description ref={ref}>Help</FormField.Description>,
        'form-field-description',
      ],
      [
        'Error',
        (ref) => <FormField.Error ref={ref}>Fix this.</FormField.Error>,
        'form-field-error',
      ],
      [
        'Control',
        (ref) => (
          <FormField.Control ref={ref as React.Ref<HTMLDivElement>}>
            Custom content
          </FormField.Control>
        ),
        'form-field-control',
      ],
    ])('passes the ref to %s', (name, renderPart, slot) => {
      const ref = createRef<HTMLElement>();
      const { container } = render(
        <FormField invalid={name === 'Error'}>{renderPart(ref)}</FormField>,
      );

      expect(ref.current).toBe(container.querySelector(`[data-slot="${slot}"]`));
    });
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
      <FormField invalid>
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
      <FormField invalid>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <TextInput id="email" aria-invalid={false} />
        <FormField.Error>Enter an email.</FormField.Error>
      </FormField>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('aria-invalid', 'true');
  });

  it('supports an explicit error association for a native input', () => {
    render(
      <FormField invalid>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <input id="email" aria-invalid aria-describedby="email-error" />
        <FormField.Error>
          <span id="email-error">Enter an email.</span>
        </FormField.Error>
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAccessibleDescription('Enter an email.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('links the error text to the input of a composed TextInput', () => {
    render(
      <FormField invalid>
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
          <FormField.Description>Hint</FormField.Description>
        </FormField>
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'aria-describedby',
      `extra ${screen.getByText('Hint').id}`,
    );
  });

  it('keeps the native input’s explicit aria-describedby', () => {
    render(
      <>
        <span id="extra">Extra</span>
        <FormField>
          <FormField.Label htmlFor="email">Email</FormField.Label>
          <input id="email" aria-describedby="extra" />
          <FormField.Description>Hint</FormField.Description>
        </FormField>
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'aria-describedby',
      'extra',
    );
  });

  it('does not repeat the description ID the control already points at', () => {
    const Field = ({ describedBy }: { describedBy?: string }) => (
      <FormField>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <TextInput id="email" aria-describedby={describedBy} />
        <FormField.Description>Hint</FormField.Description>
      </FormField>
    );
    const { rerender } = render(<Field />);
    const hintId = screen.getByText('Hint').id;

    rerender(<Field describedBy={hintId} />);
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute(
      'aria-describedby',
      hintId,
    );
  });

  it('supports an explicit description association for a native input', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="email">Email</FormField.Label>
        <input id="email" aria-describedby="email-hint" />
        <FormField.Description>
          <span id="email-hint">Hint</span>
        </FormField.Description>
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
      <FormField invalid>
        <FormField.Label htmlFor="control">Field</FormField.Label>
        {control}
        <FormField.Error>Fix this.</FormField.Error>
      </FormField>,
    );
    const element = getControl();
    const errorId = screen.getByText('Fix this.').id;
    const result = {
      describedBy: element
        .getAttribute('aria-describedby')
        ?.split(' ')
        .map((id) => (id === errorId ? 'error' : id)),
      invalid: element.getAttribute('aria-invalid'),
    };
    unmount();
    return result;
  };

  it('links the error text when given directly', () => {
    const { describedBy, invalid } = linking(renderControl());
    expect(describedBy).toContain('error');
    expect(invalid).toBe('true');
  });

  it('links the same way when wrapped in a component that does not forward props', () => {
    expect(linking(<Wrapped />)).toEqual(linking(renderControl()));
  });
});

describe('FormField with nested controls', () => {
  it('links a checkbox group, not each checkbox in it', () => {
    render(
      <FormField invalid>
        <FormField.Label>Plans</FormField.Label>
        <CheckboxGroup aria-label="Plans">
          <Checkbox label="Basic" />
          <Checkbox label="Pro" />
        </CheckboxGroup>
        <FormField.Error>Pick one.</FormField.Error>
      </FormField>,
    );
    expect(screen.getByRole('group', { name: 'Plans' })).toHaveAttribute(
      'aria-describedby',
      screen.getByText('Pick one.').id,
    );
    for (const checkbox of screen.getAllByRole('checkbox')) {
      expect(checkbox).not.toHaveAttribute('aria-describedby');
      expect(checkbox).not.toHaveAttribute('aria-invalid');
    }
  });

  it('links a radio group, not each radio in it', () => {
    render(
      <FormField invalid>
        <FormField.Label>Plan</FormField.Label>
        <RadioButtonGroup aria-label="Plan">
          <RadioButton value="basic" label="Basic" />
          <RadioButton value="pro" label="Pro" />
        </RadioButtonGroup>
        <FormField.Error>Pick one.</FormField.Error>
      </FormField>,
    );
    expect(screen.getByRole('radiogroup')).toHaveAttribute(
      'aria-describedby',
      screen.getByText('Pick one.').id,
    );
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
      <FormField invalid>
        <FormField.Label>Owner</FormField.Label>
        {renderOverlay(<TextInput aria-label="Search people" />)}
        <FormField.Error>Pick an owner.</FormField.Error>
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
      <FormField invalid>
        <FormField.Label>Email</FormField.Label>
        <div data-testid="wrapper">
          <TextInput aria-label="Email" />
        </div>
        <FormField.Error>Enter an email.</FormField.Error>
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
      <FormField invalid>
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
      <FormField invalid>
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
    const Field = ({ invalid }: { invalid?: boolean }) => (
      <FormField invalid={invalid}>
        <FormField.Label>Email</FormField.Label>
        <div>Child</div>
        <FormField.Description>We never share it.</FormField.Description>
        <FormField.Error>Enter an email.</FormField.Error>
      </FormField>
    );
    const { rerender } = render(<Field />);
    const helper = screen.getByText('We never share it.');

    rerender(<Field invalid />);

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

  it('links to the explicitly assigned ID on a wrapped and composed input through htmlFor', () => {
    const BillingInput = () => (
      <TextInput id="billing-root">
        <TextInput.Input id="billing-input" />
      </TextInput>
    );
    render(
      <FormField>
        <FormField.Label htmlFor="billing-input">Billing email</FormField.Label>
        <BillingInput />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Billing email' })).toHaveAttribute(
      'id',
      'billing-input',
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

  it('gives the field id to the first input only', () => {
    render(
      <FormField variant="horizontal">
        <FormField.Label>Name</FormField.Label>
        <TextInput />
        <TextInput aria-label="Last name" />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('id');
    expect(screen.getByRole('textbox', { name: 'Last name' })).not.toHaveAttribute('id');
  });

  it('keeps the field id unused when the first input has its own id', () => {
    render(
      <FormField>
        <FormField.Label htmlFor="first-name">Name</FormField.Label>
        <TextInput id="first-name" />
        <TextInput aria-label="Last name" />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('id', 'first-name');
    expect(screen.getByRole('textbox', { name: 'Last name' })).not.toHaveAttribute('id');
  });

  it.each<[string, () => React.ReactElement, () => HTMLElement]>([
    ['Textarea', () => <Textarea />, () => screen.getByRole('textbox', { name: 'Notes' })],
    [
      'Select',
      () => <Select options={[{ value: 'pl', label: 'Poland' }]} placeholder="Pick one" />,
      () => screen.getByRole('combobox', { name: 'Notes' }),
    ],
    [
      'DatePicker',
      () => <DatePicker placeholder="Pick a date" />,
      () => screen.getByRole('button', { name: 'Notes' }),
    ],
  ])('links the label to a %s without explicit ids', (_, renderControl, getControl) => {
    render(
      <FormField>
        <FormField.Label>Notes</FormField.Label>
        {renderControl()}
      </FormField>,
    );

    expect(getControl()).toBeInTheDocument();
  });

  it('leaves for off a label with an id', () => {
    render(
      <FormField>
        <FormField.Label id="actions-label">Actions</FormField.Label>
        <div role="group" aria-labelledby="actions-label" />
      </FormField>,
    );

    expect(screen.getByText('Actions').closest('label')).not.toHaveAttribute('for');
    expect(screen.getByRole('group', { name: 'Actions' })).toBeInTheDocument();
  });

  it('moves the field id to a control that replaces the input', () => {
    const { rerender } = render(
      <FormField>
        <FormField.Label>Due date</FormField.Label>
        <TextInput />
      </FormField>,
    );

    rerender(
      <FormField>
        <FormField.Label>Due date</FormField.Label>
        <Textarea />
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Due date' })).toBeInTheDocument();
  });

  it('moves the field id to the next input when the first one unmounts', () => {
    const fields = (showFirst: boolean) => (
      <FormField>
        <FormField.Label>Name</FormField.Label>
        {showFirst && <TextInput aria-label="First name" />}
        <TextInput />
      </FormField>
    );
    const { rerender } = render(fields(true));

    rerender(fields(false));

    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('id');
  });

  it('links the input that mounts after a sibling suspended its first render', async () => {
    let resolve = () => {};
    const ready = new Promise<void>((done) => {
      resolve = done;
    });
    const Loads = () => {
      use(ready);
      return null;
    };
    const field = (withInput: boolean) => (
      <FormField>
        <FormField.Label>Name</FormField.Label>
        {withInput && (
          <Suspense fallback={null}>
            <TextInput />
            <Loads />
          </Suspense>
        )}
      </FormField>
    );
    const { rerender } = render(field(false));

    await act(async () => rerender(field(true)));
    await act(async () => resolve());

    expect(await screen.findByRole('textbox', { name: 'Name' })).toBeInTheDocument();
  });

  it('says nothing about the label of a control that is still loading', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    let finishLoading: (module: { default: React.ComponentType }) => void = () => {};
    const LazyInput = lazy(
      () =>
        new Promise<{ default: React.ComponentType }>((resolve) => {
          finishLoading = resolve;
        }),
    );
    render(
      <FormField>
        <FormField.Label>Email</FormField.Label>
        <Suspense fallback={<p>Loading</p>}>
          <LazyInput />
        </Suspense>
      </FormField>,
    );
    expect(screen.getByText('Loading')).toBeInTheDocument();
    await act(async () => finishLoading({ default: () => <TextInput /> }));

    expect(screen.getByRole('textbox', { name: 'Email' })).toBeInTheDocument();
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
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

  it('switches the accessible description and invalid state when an error appears and clears', () => {
    const Hint = () => <FormFieldDescription>Use your company email.</FormFieldDescription>;
    const Field = ({ error }: { error?: string }) => (
      <FormField invalid={Boolean(error)}>
        <FormField.Label>Work email</FormField.Label>
        <TextInput />
        <Hint />
        <FormField.Error>{error}</FormField.Error>
      </FormField>
    );
    const { rerender } = render(<Field />);
    const input = screen.getByRole('textbox', { name: 'Work email' });
    expect(input).toHaveAttribute(
      'aria-describedby',
      screen.getByText('Use your company email.').id,
    );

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

describe('FormField server render', () => {
  const parse = (tree: React.ReactElement) => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(tree);
    return container;
  };

  it('links the label to the TextInput in the server HTML', () => {
    const html = parse(
      <FormField>
        <FormField.Label>Billing email</FormField.Label>
        <TextInput />
      </FormField>,
    );

    const input = html.querySelector('input')!;
    expect(input.id).not.toBe('');
    expect(html.querySelector('label')).toHaveAttribute('for', input.id);
  });

  it('describes and marks an invalid control with the error in the server HTML', () => {
    const html = parse(
      <FormField invalid>
        <FormField.Label>Billing email</FormField.Label>
        <TextInput />
        <FormField.Description>We send receipts here.</FormField.Description>
        <FormField.Error>Enter an email.</FormField.Error>
      </FormField>,
    );

    const input = html.querySelector('input')!;
    const error = html.querySelector('[data-slot="form-field-error"]')!;
    expect(input).toHaveAttribute('aria-describedby', error.id);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(html.querySelector('[data-slot="form-field-description"]')).toBeNull();
  });

  it('gives only the first input the field id in the server HTML', () => {
    const html = parse(
      <FormField variant="horizontal">
        <FormField.Label>Name</FormField.Label>
        <TextInput aria-label="First name" />
        <TextInput aria-label="Last name" />
      </FormField>,
    );

    const [first, last] = html.querySelectorAll('input');
    expect(html.querySelector('label')).toHaveAttribute('for', first.id);
    expect(last).not.toHaveAttribute('id');
  });
});

describe('FormField.Control', () => {
  it('marks the part with data-slot and as the field control', () => {
    render(
      <FormField>
        <FormField.Label>Actions</FormField.Label>
        <FormField.Control data-testid="control">Custom content</FormField.Control>
      </FormField>,
    );

    const control = screen.getByTestId('control');
    expect(control).toHaveAttribute('data-slot', 'form-field-control');
    expect(control).toHaveAttribute('data-form-field-part', 'control');
  });

  it('links a native input given through asChild to the label, description and error', () => {
    const field = (invalid: boolean) => (
      <FormField invalid={invalid}>
        <FormField.Label>Accent colour</FormField.Label>
        <FormField.Control asChild>
          <input type="color" />
        </FormField.Control>
        <FormField.Description>Used for buttons and links.</FormField.Description>
        <FormField.Error>Pick a darker colour.</FormField.Error>
      </FormField>
    );
    const { rerender } = render(field(false));

    const input = screen.getByLabelText('Accent colour');
    expect(input).toHaveAccessibleDescription('Used for buttons and links.');
    expect(input).not.toHaveAttribute('aria-invalid');

    rerender(field(true));
    expect(input).toHaveAccessibleDescription('Pick a darker colour.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('keeps the field wiring off the Wideset controls inside an asChild element', () => {
    render(
      <FormField>
        <FormField.Label id="tags-label">Tags</FormField.Label>
        <FormField.Control asChild>
          <div role="group" aria-labelledby="tags-label">
            <TextInput aria-label="New tag" />
          </div>
        </FormField.Control>
        <FormField.Description>Press Enter to add a tag.</FormField.Description>
      </FormField>,
    );

    expect(screen.getByRole('group', { name: 'Tags' })).toHaveAccessibleDescription(
      'Press Enter to add a tag.',
    );
    expect(screen.getByRole('textbox', { name: 'New tag' })).not.toHaveAttribute(
      'aria-describedby',
    );
  });

  it('lets the Wideset control inside a plain Control link to the field', () => {
    render(
      <FormField>
        <FormField.Label>Invite by e-mail</FormField.Label>
        <FormField.Control className="flex">
          <TextInput />
          <button type="button">Send</button>
        </FormField.Control>
        <FormField.Description>We send one invite per address.</FormField.Description>
      </FormField>,
    );

    expect(screen.getByRole('textbox', { name: 'Invite by e-mail' })).toHaveAccessibleDescription(
      'We send one invite per address.',
    );
  });

  it('places only the Select trigger in the control column, not the hidden select a form adds', () => {
    const { container } = render(
      <form>
        <FormField variant="horizontal">
          <FormField.Label>Country</FormField.Label>
          <Select name="country" options={[{ label: 'Poland', value: 'pl' }]} />
          <FormField.Description>Your billing country.</FormField.Description>
        </FormField>
      </form>,
    );

    const field = container.querySelector('[data-slot="form-field"]');
    expect(field?.querySelector(':scope > select')).toBeInTheDocument();
    expect(field?.querySelectorAll(':scope > [data-form-field-part="control"]')).toHaveLength(1);
    expect(screen.getByRole('combobox', { name: 'Country' })).toHaveAttribute(
      'data-form-field-part',
      'control',
    );
  });

  it("keeps the asChild element's own description next to the field's error", () => {
    render(
      <FormField invalid>
        <FormField.Label>Accent colour</FormField.Label>
        <p id="accent-hint">Shown on buttons.</p>
        <FormField.Control asChild>
          <input type="color" aria-describedby="accent-hint" />
        </FormField.Control>
        <FormField.Error>Pick a darker colour.</FormField.Error>
      </FormField>,
    );

    expect(screen.getByLabelText('Accent colour')).toHaveAccessibleDescription(
      'Shown on buttons. Pick a darker colour.',
    );
  });

  it('marks the asChild element invalid while the field is, even if it sets aria-invalid={false}', () => {
    render(
      <FormField invalid>
        <FormField.Label>Accent colour</FormField.Label>
        <FormField.Control asChild>
          <input type="color" aria-invalid={false} />
        </FormField.Control>
        <FormField.Error>Pick a darker colour.</FormField.Error>
      </FormField>,
    );

    expect(screen.getByLabelText('Accent colour')).toHaveAttribute('aria-invalid', 'true');
  });

  it("links the label to the asChild element's own id", () => {
    render(
      <FormField>
        <FormField.Label htmlFor="accent">Accent colour</FormField.Label>
        <FormField.Control asChild>
          <input id="accent" type="color" />
        </FormField.Control>
      </FormField>,
    );

    expect(screen.getByLabelText('Accent colour')).toHaveAttribute('id', 'accent');
  });

  it('passes a ref typed for the child element through asChild', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <FormField>
        <FormField.Label>Accent colour</FormField.Label>
        <FormField.Control asChild ref={ref}>
          <input type="color" />
        </FormField.Control>
      </FormField>,
    );

    expect(ref.current).toBe(screen.getByLabelText('Accent colour'));
  });

  it("keeps the field's error wiring when a Server Component passes the child as a lazy reference", () => {
    const input = <input type="color" aria-describedby="accent-hint" aria-invalid={false} />;
    const payload = Object.assign(Promise.resolve(input), { status: 'fulfilled', value: input });
    const lazyInput = {
      $$typeof: Symbol.for('react.lazy'),
      _payload: payload,
      _init: (resolved: typeof payload) => resolved.value,
    } as unknown as React.ReactElement;

    render(
      <FormField invalid>
        <FormField.Label>Accent colour</FormField.Label>
        <p id="accent-hint">Shown on buttons.</p>
        <FormField.Control asChild>{lazyInput}</FormField.Control>
        <FormField.Error>Pick a darker colour.</FormField.Error>
      </FormField>,
    );

    const control = screen.getByLabelText('Accent colour');
    expect(control).toHaveAccessibleDescription('Shown on buttons. Pick a darker colour.');
    expect(control).toHaveAttribute('aria-invalid', 'true');
  });
});
