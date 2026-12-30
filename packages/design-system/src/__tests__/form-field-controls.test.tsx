import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';

import * as lib from '../index';
import {
  Calendar,
  Checkbox,
  ComboBox,
  DatePicker,
  DateRangePicker,
  FileUpload,
  FormField,
  MultiSelect,
  RadioButton,
  Search,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  Textarea,
  TextInput,
  Tile,
  TimePicker,
} from '../index';

const exports = lib as unknown as Record<string, unknown>;
const OPTIONS = [{ value: 'a', label: 'Alpha' }];
const noop = () => {};

type Control = { role: string; element: ReactElement };

const CONTROLS: Record<string, Record<string, Control>> = {
  Calendar: { Calendar: { role: 'group', element: <Calendar mode="single" /> } },
  Checkbox: {
    Checkbox: { role: 'checkbox', element: <Checkbox aria-label="Alpha" /> },
    'Checkbox with a label': { role: 'checkbox', element: <Checkbox label="Alpha" /> },
    'Checkbox.Group': {
      role: 'group',
      element: (
        <Checkbox.Group>
          <Checkbox label="Alpha" />
        </Checkbox.Group>
      ),
    },
  },
  ComboBox: { ComboBox: { role: 'combobox', element: <ComboBox options={OPTIONS} /> } },
  DatePicker: { DatePicker: { role: 'button', element: <DatePicker /> } },
  DateRangePicker: { DateRangePicker: { role: 'button', element: <DateRangePicker /> } },
  FileUpload: {
    FileUpload: { role: 'button', element: <FileUpload onBrowse={noop} /> },
    'FileUpload with a Browse button': {
      role: 'button',
      element: <FileUpload browse onBrowse={noop} />,
    },
    'FileUpload as a button': {
      role: 'button',
      element: <FileUpload type="button" onBrowse={noop} />,
    },
    'FileUpload.Dropzone': { role: 'button', element: <FileUpload.Dropzone onBrowse={noop} /> },
    'FileUpload.Trigger': { role: 'button', element: <FileUpload.Trigger onBrowse={noop} /> },
  },
  MultiSelect: { MultiSelect: { role: 'button', element: <MultiSelect options={OPTIONS} /> } },
  RadioButton: {
    'RadioButton.Group': {
      role: 'radiogroup',
      element: (
        <RadioButton.Group>
          <RadioButton value="a" label="Alpha" />
        </RadioButton.Group>
      ),
    },
  },
  Search: { Search: { role: 'searchbox', element: <Search /> } },
  SegmentedControl: {
    SegmentedControl: {
      role: 'radiogroup',
      element: (
        <SegmentedControl>
          <SegmentedControl.Item value="a">Alpha</SegmentedControl.Item>
        </SegmentedControl>
      ),
    },
  },
  Select: { Select: { role: 'combobox', element: <Select options={OPTIONS} /> } },
  Slider: { Slider: { role: 'slider', element: <Slider /> } },
  Switch: {
    Switch: { role: 'switch', element: <Switch aria-label="Alpha" /> },
    'Switch with a label': { role: 'switch', element: <Switch label="Alpha" /> },
  },
  TextInput: { TextInput: { role: 'textbox', element: <TextInput /> } },
  Textarea: { Textarea: { role: 'textbox', element: <Textarea /> } },
  Tile: {
    'Tile.Checkbox': { role: 'checkbox', element: <Tile.Checkbox title="Alpha" /> },
    'Tile.RadioGroup': {
      role: 'radiogroup',
      element: (
        <Tile.RadioGroup>
          <Tile.Radio value="a" title="Alpha" />
        </Tile.RadioGroup>
      ),
    },
    'Tile.RadioGroup with a label': {
      role: 'radiogroup',
      element: (
        <Tile.RadioGroup label="Plan">
          <Tile.Radio value="a" title="Alpha" />
        </Tile.RadioGroup>
      ),
    },
  },
  TimePicker: { TimePicker: { role: 'combobox', element: <TimePicker /> } },
};

const NOT_CONTROLS = [
  'Accordion',
  'ActionBar',
  'ActionTile',
  'AppShell',
  'Avatar',
  'Breadcrumbs',
  'Button',
  'Card',
  'Chip',
  'Count',
  'Divider',
  'DropdownMenu',
  'FileItem',
  'FilterButton',
  'FormField',
  'IconButton',
  'Illustration',
  'InlineAlert',
  'LinkButton',
  'ListItem',
  'Modal',
  'MotionProvider',
  'NavigationBar',
  'Pagination',
  'Popup',
  'ProgressBar',
  'ProgressStepper',
  'ProgressTracker',
  'Shortcut',
  'Sidebar',
  'Sidepanel',
  'SplitButton',
  'Spreadsheet',
  'StatusBadge',
  'StatusModal',
  'SystemAlert',
  'Table',
  'Tabs',
  'Tag',
  'TextLink',
  'Toast',
  'ToastContext',
  'ToastProvider',
  'Tooltip',
  'TreeView',
];

const componentNames = Object.entries(exports)
  .filter(
    ([name, value]) =>
      /^[A-Z][a-z]/.test(name) &&
      (typeof value === 'function' ||
        (typeof value === 'object' && value !== null && '$$typeof' in value)),
  )
  .map(([name]) => name);
const topLevelNames = componentNames.filter(
  (name) =>
    !componentNames.some(
      (parent) =>
        name !== parent &&
        name.startsWith(parent) &&
        name.slice(parent.length) in (exports[parent] as object),
    ),
);

const linkedTo = (root: Element, id: string) =>
  [...root.querySelectorAll('[aria-describedby]')].filter((element) =>
    element.getAttribute('aria-describedby')?.split(' ').includes(id),
  );

describe('form controls in a FormField', () => {
  it('sorts every public component into a form control or not one', () => {
    expect([...topLevelNames].sort()).toEqual([...Object.keys(CONTROLS), ...NOT_CONTROLS].sort());
  });

  describe.each(Object.values(CONTROLS).flatMap((controls) => Object.entries(controls)))(
    '%s',
    (_name, { role, element }) => {
      const renderField = () => {
        const { container } = render(
          <FormField invalid>
            {element}
            <FormField.Error>Pick one.</FormField.Error>
          </FormField>,
        );
        return container.firstElementChild as HTMLElement;
      };

      it('is placed as the control of the field', () => {
        const root = renderField();
        const [control] = root.children;
        expect(root.children).toHaveLength(2);
        expect(control).toHaveAttribute('data-form-field-part', 'control');
      });

      it(`links its ${role}, and nothing else, to the message`, () => {
        const root = renderField();
        const message = root.querySelector('[data-slot="form-field-error"]') as HTMLElement;
        const linked = linkedTo(root, message.id);
        expect(linked).toHaveLength(1);
        expect(within(root).getAllByRole(role)).toContain(linked[0]);
        expect(linked[0]).toHaveAttribute('aria-invalid', 'true');
        expect(root.querySelectorAll('[aria-invalid="true"]')).toHaveLength(1);
      });
    },
  );

  it('links each tile in a layout of your own', () => {
    const { container } = render(
      <FormField>
        <FormField.Control>
          <Tile.Checkbox title="Alpha" />
          <Tile.Checkbox title="Beta" />
        </FormField.Control>
        <FormField.Description>Pick any.</FormField.Description>
      </FormField>,
    );
    const message = container.querySelector('[data-slot="form-field-description"]') as HTMLElement;
    expect(linkedTo(container, message.id)).toEqual(within(container).getAllByRole('checkbox'));
  });

  it('leaves the calendar in an open DatePicker out of the field', async () => {
    const { container, baseElement } = render(
      <FormField invalid>
        <DatePicker />
        <FormField.Error>Pick a date.</FormField.Error>
      </FormField>,
    );
    await userEvent.click(screen.getByRole('button'));
    const calendar = baseElement.querySelector('[data-slot="calendar"]');
    const message = container.querySelector('[data-slot="form-field-error"]') as HTMLElement;
    expect(calendar).not.toBeNull();
    expect(calendar).not.toHaveAttribute('data-form-field-part');
    expect(calendar).not.toHaveAttribute('role');
    expect(linkedTo(baseElement, message.id)).toHaveLength(1);
  });

  it.each([
    ['Calendar', <Calendar key="calendar" mode="single" />, '[data-slot="calendar"]'],
    [
      'Tile.RadioGroup',
      <Tile.RadioGroup key="tiles" label="Plan">
        <Tile.Radio value="a" title="Alpha" />
      </Tile.RadioGroup>,
      '[data-slot="tile-radio-group"]',
    ],
  ])('adds nothing to a %s outside a field', (_name, element, selector) => {
    const { container } = render(element);
    const control = container.querySelector(selector);
    expect(control).not.toHaveAttribute('aria-describedby');
    expect(control).not.toHaveAttribute('aria-invalid');
    expect(container.querySelector('[data-form-field-part]')).toBeNull();
  });
});
