import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { exampleStory } from '../../stories/example';
import { Button } from '../button/Button';
import { Calendar } from '../calendar/Calendar';
import { Checkbox } from '../checkbox/Checkbox';
import { DatePicker } from '../datepicker/DatePicker';
import { FileItem } from '../file-upload/FileItem';
import { FileUpload } from '../file-upload/FileUpload';
import { MultiSelect } from '../multi-select/MultiSelect';
import { RadioButton } from '../radio-button/RadioButton';
import { Select } from '../select/Select';
import { TextInput } from '../text-input/TextInput';
import { Textarea } from '../textarea/Textarea';
import CustomControlExample from './examples/form-field/custom-control';
import customControlSource from './examples/form-field/custom-control?raw';
import SelfLabelledControlExample from './examples/form-field/self-labelled-control';
import selfLabelledControlSource from './examples/form-field/self-labelled-control?raw';
import StatesExample from './examples/form-field/states';
import statesSource from './examples/form-field/states?raw';
import VariantsExample from './examples/form-field/variants';
import variantsSource from './examples/form-field/variants?raw';
import { FormField } from './FormField';

const meta = {
  parameters: {
    docs: {
      description: {
        component: `FormField groups a control with its label, helper text, and validation message.

**Composition**

\`\`\`tsx
<FormField>
  <FormField.Label>Work email</FormField.Label>
  <TextInput type="email" />
  <FormField.Description>Use your company email address.</FormField.Description>
</FormField>
\`\`\`

Use FormField.Error for a validation message. Use FormField.LabelSuffix inside the label, and FormField.Tooltip or FormField.Aside alongside it. Wrap a native input or a control of your own in FormField.Control with asChild.`,
      },
    },
  },
  title: 'Form/FormField',
  tags: ['autodocs'],
  component: FormField,
  argTypes: {
    variant: {
      description: 'Layout variant of the form field.',
      table: { category: 'Appearance' },
      control: 'radio',
      options: ['vertical', 'horizontal'],
    },
    className: { table: { category: 'Appearance' }, control: 'text' },
    WrapperComponent: {
      table: { category: 'Behavior' },
      control: 'radio',
      options: ['div', 'fieldset'],
    },
  },
} satisfies Meta<typeof FormField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  parameters: { docs: { description: { story: 'Minimal example with editable controls.' } } },
  render: (args) => (
    <div className="max-w-xs">
      <FormField {...args}>
        <FormField.Label>Billing email</FormField.Label>
        <TextInput type="email" placeholder="name@company.com" />
        <FormField.Description>We send receipts here.</FormField.Description>
      </FormField>
    </div>
  ),
  args: {
    variant: 'vertical',
    WrapperComponent: 'div',
  },
};

export const Variants: Story = {
  ...exampleStory(VariantsExample, variantsSource),
};

export const States: Story = {
  ...exampleStory(StatesExample, statesSource),
};

export const SelfLabelledControl: Story = {
  ...exampleStory(SelfLabelledControlExample, selfLabelledControlSource),
};

export const CustomControl: Story = {
  ...exampleStory(CustomControlExample, customControlSource),
};

export const Composition: Story = {
  parameters: {
    docs: { description: { story: 'Place additional label information alongside the field.' } },
  },
  render: () => (
    <FormField className="w-[28rem] max-w-full">
      <FormField.Label>
        Work email <FormField.LabelSuffix>(optional)</FormField.LabelSuffix>
      </FormField.Label>
      <FormField.Tooltip aria-label="About work email">
        We use it to send updates about your workspace.
      </FormField.Tooltip>
      <FormField.Aside>80 characters max</FormField.Aside>
      <TextInput type="email" maxLength={80} />
      <FormField.Description>Use your company email address.</FormField.Description>
    </FormField>
  ),
};

export const ControlTypes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Build a settings form with radio and checkbox groups, text, file, calendar, select, date, and custom action controls. Wideset controls pick up the help text on their own; give a custom group an id on its help text and point aria-describedby at it.',
      },
    },
  },
  render: function Render() {
    const [selectedDate, setSelectedDate] = useState<Date | undefined>();
    const locationOptions = [
      { label: 'Poland', value: 'poland' },
      { label: 'Germany', value: 'germany' },
      { label: 'United States', value: 'united-states' },
      { label: 'Canada', value: 'canada' },
    ];
    return (
      <div className="gap-ws-8 flex max-w-3xl flex-col">
        <FormField WrapperComponent="fieldset">
          <FormField.Label id="payment-method-label">Payment method</FormField.Label>
          <RadioButton.Group aria-labelledby="payment-method-label" defaultValue="card">
            <RadioButton value="card" label="Card" />
            <RadioButton value="bank-transfer" label="Bank transfer" />
          </RadioButton.Group>
          <FormField.Description>Select one option</FormField.Description>
        </FormField>
        <FormField variant="horizontal" WrapperComponent="fieldset">
          <FormField.Label id="notifications-label">Notifications</FormField.Label>
          <Checkbox.Group aria-labelledby="notifications-label">
            <Checkbox label="Email" defaultChecked />
            <Checkbox label="Text message" />
          </Checkbox.Group>
          <FormField.Description>Choose where to receive account updates.</FormField.Description>
        </FormField>
        <FormField>
          <FormField.Label htmlFor="comment">Your comment</FormField.Label>
          <Textarea id="comment" maxLength={100} />
          <FormField.Description>Max 100 characters</FormField.Description>
        </FormField>
        <FormField>
          <FormField.Label id="actions-label">Actions</FormField.Label>
          <FormField.Control asChild>
            <div
              role="group"
              aria-labelledby="actions-label"
              className="gap-ws-3 flex flex-wrap items-center"
            >
              <Button>Approve</Button>
              <Button preset="ghost">Reject</Button>
            </div>
          </FormField.Control>
          <FormField.Description>
            FormField can wrap custom content, not only classic inputs.
          </FormField.Description>
        </FormField>
        <FormField>
          <FormField.Label id="attachments-label">Attachments</FormField.Label>
          <FormField.Control asChild>
            <div
              role="group"
              aria-labelledby="attachments-label"
              className="gap-ws-7 flex flex-col"
            >
              <FileUpload browse onBrowse={() => {}} />
              <FileItem onRemove={() => {}}>
                <FileItem.Thumbnail name="project-brief.pdf" />
                <FileItem.Title>project-brief.pdf</FileItem.Title>
                <FileItem.Description>2.4MB</FileItem.Description>
              </FileItem>
              <FileItem isLoading>
                <FileItem.Thumbnail name="homepage-mockup.png" />
                <FileItem.Title>homepage-mockup.png</FileItem.Title>
                <FileItem.Description>8.1MB{'12 seconds left'}</FileItem.Description>
              </FileItem>
            </div>
          </FormField.Control>
          <FormField.Description>
            Upload supporting assets as PDF, PNG, or JPG files.
          </FormField.Description>
        </FormField>
        <FormField>
          <FormField.Label id="publish-date-label">Publish date</FormField.Label>
          <FormField.Control asChild>
            <div role="group" aria-labelledby="publish-date-label">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                footer={
                  selectedDate ? `Selected: ${selectedDate.toLocaleDateString()}` : 'Pick a date'
                }
              />
            </div>
          </FormField.Control>
          <FormField.Description>Choose when this content should go live.</FormField.Description>
        </FormField>
        <FormField>
          <FormField.Label htmlFor="country-select">Country</FormField.Label>
          <Select
            id="country-select"
            className="w-full"
            options={locationOptions}
            placeholder="Select country"
            defaultValue="poland"
          />
          <FormField.Description>Select your billing country.</FormField.Description>
        </FormField>
        <FormField>
          <FormField.Label htmlFor="markets-select">Markets</FormField.Label>
          <MultiSelect
            id="markets-select"
            className="w-full"
            options={locationOptions}
            placeholder="Select markets"
            defaultValue={['poland', 'germany']}
            hasSearch
            hasSelectAll
          />
          <FormField.Description>Select one or more launch markets.</FormField.Description>
        </FormField>
        <FormField>
          <FormField.Label>Due date</FormField.Label>
          <DatePicker
            className="w-full"
            aria-label="Due date"
            placeholder="Pick a date"
            defaultSelected="2026-05-20"
          />
        </FormField>
      </div>
    );
  },
};

export const HorizontalStackedControls: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Several controls in a horizontal field stack in the control column, with the description under the label. The field is a fieldset named by its label, and each control has its own name.',
      },
    },
  },
  render: () => (
    <FormField
      variant="horizontal"
      WrapperComponent="fieldset"
      aria-labelledby="shipping-address-label"
      className="w-[36rem] max-w-full"
    >
      <FormField.Label id="shipping-address-label">Shipping address</FormField.Label>
      <TextInput aria-label="Street address" placeholder="221B Baker Street" />
      <TextInput aria-label="City" placeholder="London" />
      <TextInput aria-label="Postal code" placeholder="NW1 6XE" />
      <FormField.Description>We ship to this address only.</FormField.Description>
    </FormField>
  ),
};
