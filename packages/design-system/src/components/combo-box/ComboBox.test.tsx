import { RiCheckboxBlankCircleLine } from '@remixicon/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { RemixiconProps } from '../../types/icon.types';
import { ComboBox } from './ComboBox';

const options = [
  { label: 'Poland', value: 'poland' },
  { label: 'USA', value: 'usa' },
  { label: 'Germany', value: 'germany' },
  { label: 'Canada', value: 'canada', disabled: true },
  { label: 'UK', value: 'uk' },
];

const MockIcon = (props: RemixiconProps) => (
  <RiCheckboxBlankCircleLine data-testid="mock-icon" {...props} />
);

const openByClick = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
  await user.click(screen.getByText(text));
  await waitFor(() => expect(screen.getByRole('combobox', { expanded: true })).toHaveFocus());
};

describe('ComboBox', () => {
  describe('rendering', () => {
    it('should render with placeholder', () => {
      render(<ComboBox options={options} placeholder="Select country" />);
      expect(screen.getByText('Select country')).toBeInTheDocument();
    });

    it('should render with defaultValue', () => {
      render(<ComboBox options={options} defaultValue="poland" />);
      expect(screen.getByText('Poland')).toBeInTheDocument();
    });

    it('should render with prefix icon', () => {
      render(
        <ComboBox options={options} placeholder="Select country">
          <ComboBox.Prefix>
            <ComboBox.Icon icon={MockIcon} />
          </ComboBox.Prefix>
        </ComboBox>,
      );
      expect(screen.getByTestId('mock-icon')).toBeInTheDocument();
    });

    it('should open from the default trigger when a wrapper component renders the prefix', async () => {
      const CountryPrefix = () => (
        <ComboBox.Prefix>
          <span data-testid="own-prefix" />
        </ComboBox.Prefix>
      );
      render(
        <ComboBox options={options} aria-label="Country">
          <CountryPrefix />
        </ComboBox>,
      );

      const trigger = screen.getByRole('combobox', { name: 'Country' });
      expect(trigger).toContainElement(screen.getByTestId('own-prefix'));
      await userEvent.click(trigger);
      expect(screen.getAllByRole('option')).toHaveLength(options.length);
    });

    it('should pass its ref and props to a composed trigger, whose own props win', () => {
      const rootRef = React.createRef<HTMLDivElement>();
      const triggerRef = React.createRef<HTMLDivElement>();
      render(
        <ComboBox
          ref={rootRef}
          options={options}
          aria-label="Country"
          placeholder="From root"
          className="root-class"
          data-testid="from-root"
          disabled
        >
          <ComboBox.Trigger ref={triggerRef} placeholder="From trigger" />
        </ComboBox>,
      );

      const trigger = screen.getByRole('combobox', { name: 'Country' });
      expect(rootRef.current).toBe(trigger);
      expect(triggerRef.current).toBe(trigger);
      expect(trigger).toBe(screen.getByTestId('from-root'));
      expect(trigger).toHaveClass('root-class');
      expect(trigger).toHaveAttribute('tabindex', '-1');
      expect(trigger).toHaveTextContent('From trigger');
    });

    it('should spread rest props onto the trigger element', () => {
      render(
        <ComboBox
          options={options}
          placeholder="Select country"
          id="country-combobox"
          aria-label="Country"
          data-testid="country-trigger"
        />,
      );

      const trigger = screen.getByRole('combobox', { name: 'Country' });
      expect(trigger).toHaveAttribute('id', 'country-combobox');
      expect(trigger).toHaveAttribute('data-testid', 'country-trigger');
    });
  });

  describe('opening and closing', () => {
    it('should open dropdown on click and show options', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Select country" />);

      await user.click(screen.getByText('Select country'));

      await waitFor(() => {
        expect(screen.getByText('Poland')).toBeInTheDocument();
        expect(screen.getByText('USA')).toBeInTheDocument();
        expect(screen.getByText('Germany')).toBeInTheDocument();
      });
    });

    it('should link the trigger to the listbox with aria-controls', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Select country" />);

      await user.click(screen.getByText('Select country'));

      await waitFor(() => {
        const combobox = screen.getByRole('combobox');
        const listbox = screen.getByRole('listbox');

        expect(listbox).toHaveAttribute('id');
        expect(combobox).toHaveAttribute('aria-controls', listbox.id);
      });
    });

    it('should close dropdown on Escape', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Select country" />);

      await user.click(screen.getByText('Select country'));
      await waitFor(() => {
        expect(screen.getByText('Poland')).toBeInTheDocument();
      });

      await user.keyboard('{Escape}');
      await waitFor(() => {
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      });
    });
  });

  describe('filtering', () => {
    it('should filter options on typing', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Select country" />);

      await openByClick(user, 'Select country');
      await user.keyboard('pol');

      await waitFor(() => {
        const listItems = screen.getAllByRole('option');
        expect(listItems).toHaveLength(1);
        expect(listItems[0]).toHaveTextContent('Poland');
      });
    });

    it('should highlight the filtered option while typing', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Select country" />);

      await openByClick(user, 'Select country');
      await user.keyboard('pol');

      await waitFor(() => {
        expect(screen.getByRole('option', { name: 'Poland' })).toHaveAttribute(
          'data-highlighted',
          'true',
        );
      });
    });
  });

  describe('selection', () => {
    it('should select option on click', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Select country" onChange={onChange} />);

      await user.click(screen.getByText('Select country'));
      await waitFor(() => {
        expect(screen.getByText('Poland')).toBeInTheDocument();
      });

      await user.click(screen.getByText('Poland'));

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledWith('poland');
        expect(screen.getByText('Poland')).toBeInTheDocument();
      });
    });

    it('should not select disabled option', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Select country" onChange={onChange} />);

      await user.click(screen.getByText('Select country'));
      await waitFor(() => {
        expect(screen.getByText('Canada')).toBeInTheDocument();
      });

      await user.click(screen.getByText('Canada'));
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should clear selected value when clear button is clicked', async () => {
      const onChange = vi.fn();
      const onClear = vi.fn();
      const user = userEvent.setup();
      render(
        <ComboBox
          options={options}
          placeholder="Select country"
          defaultValue="poland"
          clearable
          onChange={onChange}
          onClear={onClear}
        />,
      );

      await user.click(screen.getByLabelText('Clear selection'));

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledWith('');
        expect(onClear).toHaveBeenCalled();
        expect(screen.getByText('Select country')).toBeInTheDocument();
      });
    });

    it('should show the clear button while typing', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Select country" clearable />);

      await openByClick(user, 'Select country');
      await user.keyboard('pol');

      await waitFor(() => {
        expect(screen.getByLabelText('Clear selection')).toBeInTheDocument();
      });
    });

    it('should leave combobox unselected when cleared', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(
        <ComboBox
          options={options}
          placeholder="Select country"
          defaultValue="poland"
          onChange={onChange}
        />,
      );

      await user.click(screen.getByText('Poland'));
      await user.clear(screen.getByDisplayValue('Poland'));

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledWith('');
        expect(screen.getByDisplayValue('')).toBeInTheDocument();
      });

      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('Select country')).toBeInTheDocument();
      });
    });
  });

  describe('accessibility', () => {
    it('should move the combobox role to the filter input while open', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Select country" aria-label="Country" />);

      await user.click(screen.getByRole('combobox', { name: 'Country' }));

      await waitFor(() => {
        const combobox = screen.getByRole('combobox', { name: 'Country' });
        expect(combobox.tagName).toBe('INPUT');
        expect(combobox).toHaveAttribute('aria-expanded', 'true');
      });
      expect(screen.getAllByRole('combobox')).toHaveLength(1);
    });

    it('should keep aria-activedescendant on the option when ComboBox.Item gets an id', async () => {
      const user = userEvent.setup();
      render(
        <ComboBox options={options}>
          <ComboBox.Trigger placeholder="Select country" aria-label="Country" />
          <ComboBox.Content>
            {(option) => <ComboBox.Item id={`custom-${option.value}`} value={option.value} />}
          </ComboBox.Content>
        </ComboBox>,
      );

      await user.click(screen.getByRole('combobox', { name: 'Country' }));
      const input = await screen.findByRole('combobox', { name: 'Country', expanded: true });
      await waitFor(() => expect(input).toHaveFocus());

      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: 'Poland' }).id,
      );
    });

    it('should point aria-activedescendant at the highlighted option', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Select country" aria-label="Country" />);

      await user.click(screen.getByRole('combobox', { name: 'Country' }));
      const input = await screen.findByRole('combobox', { name: 'Country', expanded: true });
      await waitFor(() => expect(input).toHaveFocus());

      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: 'Poland' }).id,
      );

      await user.keyboard('{ArrowDown}');

      expect(input).toHaveAttribute(
        'aria-activedescendant',
        screen.getByRole('option', { name: 'USA' }).id,
      );
    });

    it('should be named by aria-labelledby', async () => {
      const user = userEvent.setup();
      render(
        <>
          <span id="country-label">Country</span>
          <ComboBox aria-labelledby="country-label" options={options} placeholder="Select" />
        </>,
      );

      expect(screen.getByRole('combobox', { name: 'Country' })).toBeInTheDocument();

      await user.click(screen.getByRole('combobox', { name: 'Country' }));

      expect(
        await screen.findByRole('combobox', { name: 'Country', expanded: true }),
      ).toBeInTheDocument();
    });
  });

  describe('keyboard navigation', () => {
    it('should navigate with ArrowDown and select with Enter', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Select country" onChange={onChange} />);

      await openByClick(user, 'Select country');
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledWith('usa');
      });
    });

    it('should highlight the first enabled option when opening with a disabled first option', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(
        <ComboBox
          options={[
            { label: 'Canada', value: 'canada', disabled: true },
            { label: 'Poland', value: 'poland' },
            { label: 'USA', value: 'usa' },
          ]}
          placeholder="Select country"
          onChange={onChange}
        />,
      );

      await openByClick(user, 'Select country');
      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledWith('poland');
      });
    });
  });

  describe('controlled mode', () => {
    it('should reflect external value changes', () => {
      const { rerender } = render(
        <ComboBox options={options} value="poland" placeholder="Select country" />,
      );
      expect(screen.getByText('Poland')).toBeInTheDocument();

      rerender(<ComboBox options={options} value="usa" placeholder="Select country" />);
      expect(screen.getByText('USA')).toBeInTheDocument();
    });
  });

  describe('filter', () => {
    it('should decide which options match the typed text', async () => {
      const user = userEvent.setup();
      render(
        <ComboBox
          options={options}
          placeholder="Country"
          filter={(option, search) => option.label.startsWith(search)}
        />,
      );

      await openByClick(user, 'Country');
      await user.keyboard('U');

      expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
        'USA',
        'UK',
      ]);
    });
  });

  describe('highlight', () => {
    it('should stay when the parent re-renders with an inline filter and options', async () => {
      const Field = () => (
        <ComboBox
          options={options.map((option) => ({ ...option }))}
          placeholder="Country"
          filter={(option, search) => option.label.includes(search)}
        />
      );
      const user = userEvent.setup();
      const { rerender } = render(<Field />);
      await openByClick(user, 'Country');
      await user.keyboard('U{ArrowDown}');
      expect(screen.getByRole('option', { name: 'UK' })).toHaveAttribute(
        'data-highlighted',
        'true',
      );

      rerender(<Field />);

      expect(screen.getByRole('option', { name: 'UK' })).toHaveAttribute(
        'data-highlighted',
        'true',
      );
    });
  });

  describe('focus after closing', () => {
    const openWithKeyboard = async (props?: Partial<React.ComponentProps<typeof ComboBox>>) => {
      const user = userEvent.setup();
      render(
        <>
          <ComboBox options={options} aria-label="Country" {...props} />
          <button type="button">Next</button>
        </>,
      );
      await user.tab();
      await user.keyboard('{ArrowDown}');
      await waitFor(() => expect(screen.getByRole('combobox', { expanded: true })).toHaveFocus());
      return user;
    };

    it.each([
      ['picking an option', '{Enter}'],
      ['Escape', '{Escape}'],
      ['accepting custom text', 'custom{Enter}'],
    ])('should return to the field after %s', async (_, keys) => {
      const user = await openWithKeyboard();
      await user.keyboard(keys);

      expect(screen.getByRole('combobox', { expanded: false })).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      await waitFor(() => expect(screen.getByRole('combobox', { expanded: true })).toHaveFocus());
    });

    it('should return to the field after clearing', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} aria-label="Country" defaultValue="usa" clearable />);

      await user.tab();
      await user.tab();
      await user.keyboard('{Enter}');

      expect(screen.getByRole('combobox', { name: 'Country' })).toHaveFocus();
    });

    it('should run onClear and return to the field after clearing typed text with the mouse', async () => {
      const onClear = vi.fn();
      const user = await openWithKeyboard({ clearable: true, onClear });
      await user.keyboard('custom');
      await user.click(screen.getByRole('button', { name: 'Clear selection' }));

      expect(onClear).toHaveBeenCalledOnce();
      expect(screen.getByRole('combobox', { expanded: false })).toHaveFocus();
    });

    it.each(['onChange', 'onClear'] as const)(
      'should leave focus where %s moves it',
      async (handler) => {
        const user = await openWithKeyboard({
          clearable: true,
          defaultValue: 'usa',
          [handler]: () => screen.getByRole('button', { name: 'Next' }).focus(),
        });
        if (handler === 'onChange') await user.keyboard('{Enter}');
        else await user.click(screen.getByRole('button', { name: 'Clear selection' }));

        expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
      },
    );

    it('should not report a blur when an option is picked', async () => {
      const onInputBlur = vi.fn();
      const user = userEvent.setup();
      render(
        <ComboBox options={options}>
          <ComboBox.Trigger aria-label="Country" onInputBlur={onInputBlur} />
          <ComboBox.Content>{(option) => <ComboBox.Item value={option.value} />}</ComboBox.Content>
        </ComboBox>,
      );
      await user.click(screen.getByRole('combobox'));
      await waitFor(() => expect(screen.getByRole('combobox', { expanded: true })).toHaveFocus());
      await user.keyboard('pol{Enter}');

      expect(screen.getByRole('combobox')).toHaveTextContent('Poland');
      expect(onInputBlur).not.toHaveBeenCalled();
    });

    it('should focus the input and close on Escape with an own inputRef', async () => {
      const inputRef = React.createRef<HTMLInputElement>();
      const user = userEvent.setup();
      render(
        <ComboBox options={options}>
          <ComboBox.Trigger aria-label="Country" inputRef={inputRef} />
          <ComboBox.Content>{(option) => <ComboBox.Item value={option.value} />}</ComboBox.Content>
        </ComboBox>,
      );
      await user.click(screen.getByRole('combobox'));
      await waitFor(() => expect(inputRef.current).toHaveFocus());
      await user.keyboard('{Escape}');

      expect(screen.getByRole('combobox', { expanded: false })).toHaveFocus();
    });

    it('should stay where the user clicked outside', async () => {
      const user = await openWithKeyboard();
      await user.click(screen.getByRole('button', { name: 'Next' }));

      expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    });
  });

  describe('composed trigger', () => {
    it('should not open or clear when only the trigger is disabled', async () => {
      const user = userEvent.setup();
      render(
        <ComboBox options={options} defaultValue="usa" clearable>
          <ComboBox.Trigger aria-label="Country" disabled />
          <ComboBox.Content>{(option) => <ComboBox.Item value={option.value} />}</ComboBox.Content>
        </ComboBox>,
      );
      await user.click(screen.getByRole('combobox'));

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Clear selection' })).not.toBeInTheDocument();
    });

    it.each([
      ['the trigger passes undefined', undefined],
      ['the trigger passes false', false],
    ])('should stay disabled by the root when %s', (_, disabled) => {
      render(
        <ComboBox options={options} disabled aria-label="Country">
          <ComboBox.Trigger disabled={disabled} />
        </ComboBox>,
      );

      const trigger = screen.getByRole('combobox', { name: 'Country' });
      expect(trigger).toHaveAttribute('data-disabled', 'true');
      expect(trigger).toHaveAttribute('tabindex', '-1');
    });
  });

  describe('composed empty message', () => {
    it('should show ComboBox.Empty only when nothing matches', async () => {
      const user = userEvent.setup();
      render(
        <ComboBox options={options}>
          <ComboBox.Trigger placeholder="Country" />
          <ComboBox.Content>{(option) => <ComboBox.Item value={option.value} />}</ComboBox.Content>
          <ComboBox.Empty>Nothing here</ComboBox.Empty>
        </ComboBox>,
      );

      await user.click(screen.getByText('Country'));
      expect(await screen.findByRole('listbox')).toBeInTheDocument();
      expect(screen.queryByText('Nothing here')).not.toBeInTheDocument();

      await user.keyboard('xyz');
      expect(await screen.findByText('Nothing here')).toBeInTheDocument();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('custom text', () => {
    it('should keep typed text that equals an option value as typed', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(
        <ComboBox
          options={[{ value: 'us', label: 'United States' }]}
          placeholder="Country"
          onChange={onChange}
        />,
      );
      await openByClick(user, 'Country');
      await user.keyboard('usb');

      expect(onChange).toHaveBeenLastCalledWith('usb');
    });

    it('should not pick an option with Enter during IME composition', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Country" onChange={onChange} />);
      await openByClick(user, 'Country');
      fireEvent.keyDown(screen.getByRole('combobox', { expanded: true }), {
        key: 'Enter',
        isComposing: true,
      });

      expect(onChange).not.toHaveBeenCalled();
    });

    it('should list every option again after the value is reset from outside', async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <ComboBox options={options} aria-label="Country" value="pol" clearable />,
      );
      await user.click(screen.getByRole('combobox'));
      await waitFor(() => expect(screen.getByRole('combobox', { expanded: true })).toHaveFocus());
      await user.keyboard('a');
      rerender(<ComboBox options={options} aria-label="Country" value="" clearable />);

      expect(screen.getAllByRole('option')).toHaveLength(options.length);
      expect(screen.queryByRole('button', { name: 'Clear selection' })).not.toBeInTheDocument();
    });

    it('should update custom value while typing', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Type or select" onChange={onChange} />);

      await openByClick(user, 'Type or select');
      await user.keyboard('custom');

      await waitFor(() => {
        expect(onChange).toHaveBeenLastCalledWith('custom');
      });
    });

    it('should accept typed custom value on Enter', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Type or select" onChange={onChange} />);

      await openByClick(user, 'Type or select');
      await user.keyboard('custom text{Enter}');

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledWith('custom text');
      });
    });

    it('should filter options while typing custom value', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Type or select" />);

      await openByClick(user, 'Type or select');
      await user.keyboard('pol');

      await waitFor(() => {
        const listItems = screen.getAllByRole('option');
        expect(listItems).toHaveLength(1);
        expect(listItems[0]).toHaveTextContent('Poland');
        expect(listItems[0]).toHaveAttribute('data-highlighted', 'true');
      });
    });

    it('should commit typed custom value on blur', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Type or select" onChange={onChange} />);

      await openByClick(user, 'Type or select');
      await user.keyboard('custom blur');
      await user.tab();

      await waitFor(() => {
        expect(onChange).toHaveBeenCalledWith('custom blur');
        expect(screen.getByText('custom blur')).toBeInTheDocument();
      });
    });

    it('should show typed custom value after blur in controlled mode', async () => {
      const user = userEvent.setup();

      const ControlledComboBox = () => {
        const [value, setValue] = React.useState('');

        return (
          <ComboBox
            options={options}
            placeholder="Type or select"
            value={value}
            onChange={setValue}
          />
        );
      };

      render(<ControlledComboBox />);

      await openByClick(user, 'Type or select');
      await user.keyboard('controlled blur');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('controlled blur')).toBeInTheDocument();
      });
    });

    it('should show typed custom value after blur when clearable is enabled', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Type or select" clearable />);

      await openByClick(user, 'Type or select');
      await user.keyboard('clearable blur');
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText('clearable blur')).toBeInTheDocument();
      });
    });

    it('should show selected option label when reopened in custom value mode', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Type or select" defaultValue="poland" />);

      await user.click(screen.getByText('Poland'));

      await waitFor(() => {
        expect(screen.getByDisplayValue('Poland')).toBeInTheDocument();
      });
    });
  });

  describe('disabled state', () => {
    it('should not open when disabled', async () => {
      const user = userEvent.setup();
      render(<ComboBox options={options} placeholder="Select country" disabled />);

      await user.click(screen.getByText('Select country'));

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('snapshots', () => {
    it('should match snapshot for default ComboBox', () => {
      const { container } = render(<ComboBox options={options} placeholder="Select country" />);
      expect(container).toMatchSnapshot();
    });

    it('should match snapshot with prefix icon', () => {
      const { container } = render(
        <ComboBox options={options} placeholder="Select country">
          <ComboBox.Prefix>
            <ComboBox.Icon icon={MockIcon} />
          </ComboBox.Prefix>
        </ComboBox>,
      );
      expect(container).toMatchSnapshot();
    });

    it.each(['sm', 'md', 'lg'] as const)('should match snapshot for size="%s"', (size) => {
      const { container } = render(
        <ComboBox options={options} placeholder="Select country" size={size} />,
      );
      expect(container).toMatchSnapshot();
    });

    it('should match snapshot for danger variant', () => {
      const { container } = render(
        <ComboBox options={options} placeholder="Select country" variant="danger" />,
      );
      expect(container).toMatchSnapshot();
    });

    it('should match snapshot for disabled state', () => {
      const { container } = render(
        <ComboBox options={options} placeholder="Select country" disabled />,
      );
      expect(container).toMatchSnapshot();
    });

    it('should match snapshot for opened dropdown with options', async () => {
      const user = userEvent.setup();
      const { baseElement } = render(<ComboBox options={options} placeholder="Select country" />);

      await user.click(screen.getByText('Select country'));

      await waitFor(() => {
        expect(screen.getByRole('listbox')).toBeInTheDocument();
      });

      expect(baseElement).toMatchSnapshot();
    });

    it.each(['sm', 'md', 'lg'] as const)(
      'should match snapshot for size="%s" with a clear button and a value',
      (size) => {
        const { container } = render(
          <ComboBox options={options} defaultValue="poland" size={size} clearable />,
        );
        expect(screen.getByRole('button', { name: 'Clear selection' })).toBeInTheDocument();
        expect(container).toMatchSnapshot();
      },
    );
  });
});

describe('ComboBox data-slot', () => {
  it('marks each part with data-slot', async () => {
    const user = userEvent.setup();
    render(
      <ComboBox options={options} placeholder="Select country">
        <ComboBox.Prefix inner>
          <ComboBox.Icon icon={RiCheckboxBlankCircleLine} />
        </ComboBox.Prefix>
      </ComboBox>,
    );
    const slot = (name: string) => document.querySelectorAll(`[data-slot="${name}"]`);
    expect(screen.getByRole('combobox')).toHaveAttribute('data-slot', 'combo-box-trigger');
    expect(slot('combo-box-prefix')).toHaveLength(1);
    expect(slot('combo-box-icon')).toHaveLength(1);

    await user.click(screen.getByText('Select country'));

    await waitFor(() => {
      expect(slot('combo-box-content')).toHaveLength(1);
    });
    expect(slot('combo-box-item')).toHaveLength(options.length);
  });
});

describe('ComboBox aria-invalid', () => {
  it('marks the filter input invalid in the danger variant', async () => {
    const user = userEvent.setup();
    render(<ComboBox options={options} placeholder="Select country" variant="danger" />);

    await user.click(screen.getByText('Select country'));

    expect(await screen.findByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
  });
});
