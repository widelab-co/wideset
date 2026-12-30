import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TZDate } from 'react-day-picker';
import { pl } from 'react-day-picker/locale';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Calendar } from './Calendar';
import type { CalendarProps } from './Calendar.types';

const disabledOptions = () =>
  screen
    .getAllByRole('option')
    .filter((option) => option.getAttribute('aria-disabled') === 'true')
    .map((option) => option.textContent);

describe('Calendar', () => {
  describe('Rendering', () => {
    it('should render days view by default', () => {
      render(<Calendar mode="single" />);

      expect(screen.getByRole('grid')).toBeInTheDocument();
    });

    it('should render with footer text', () => {
      render(<Calendar mode="single" footer="Pick a date" />);

      expect(screen.getByText('Pick a date')).toBeInTheDocument();
    });

    it('should render with custom footer element', () => {
      render(<Calendar mode="single" footer={<span data-testid="custom-footer">Custom</span>} />);

      expect(screen.getByTestId('custom-footer')).toBeInTheDocument();
    });

    it('should allow to pass additional props', () => {
      render(<Calendar mode="single" className="custom-class" data-testid="calendar" />);

      expect(screen.getByTestId('calendar')).toHaveClass('custom-class');
    });
  });

  describe('Interaction', () => {
    it('should open month picker when month trigger is clicked', async () => {
      const user = userEvent.setup();

      render(<Calendar mode="single" month={new Date(2025, 0, 1)} />);

      await user.click(screen.getByRole('button', { description: 'Select month' }));

      const listbox = screen.getByRole('listbox', { name: 'Month selection' });
      expect(within(listbox).getByText('Select month')).toBeInTheDocument();

      const monthOptions = screen.getAllByRole('option');
      expect(monthOptions).toHaveLength(12);
    });

    it('should call onMonthSelect when a month is clicked', async () => {
      const user = userEvent.setup();
      const onMonthSelect = vi.fn();

      render(<Calendar mode="single" month={new Date(2025, 0, 1)} onMonthSelect={onMonthSelect} />);

      await user.click(screen.getByRole('button', { description: 'Select month' }));
      await user.click(screen.getByRole('option', { name: 'Mar' }));

      expect(onMonthSelect).toHaveBeenCalledWith(2);
    });

    it('should close month picker after selection', async () => {
      const user = userEvent.setup();

      render(<Calendar mode="single" month={new Date(2025, 0, 1)} />);

      await user.click(screen.getByRole('button', { description: 'Select month' }));
      await user.click(screen.getByRole('option', { name: 'Mar' }));

      expect(screen.queryByRole('listbox', { name: 'Month selection' })).not.toBeInTheDocument();
    });

    it('should open year picker when year trigger is clicked', async () => {
      const user = userEvent.setup();

      render(<Calendar mode="single" month={new Date(2025, 0, 1)} />);

      await user.click(screen.getByRole('button', { description: 'Select year' }));

      const listbox = screen.getByRole('listbox', { name: 'Year selection' });
      expect(within(listbox).getByText('Select year')).toBeInTheDocument();
    });

    it('should call onYearSelect when a year is clicked', async () => {
      const user = userEvent.setup();
      const onYearSelect = vi.fn();

      render(<Calendar mode="single" month={new Date(2025, 0, 1)} onYearSelect={onYearSelect} />);

      await user.click(screen.getByRole('button', { description: 'Select year' }));

      const yearButtons = screen.getAllByRole('option');
      await user.click(yearButtons[0]);

      expect(onYearSelect).toHaveBeenCalledTimes(1);
    });

    it('should navigate year pages in year picker', async () => {
      const user = userEvent.setup();

      render(<Calendar mode="single" month={new Date(2025, 0, 1)} />);

      await user.click(screen.getByRole('button', { description: 'Select year' }));

      const yearsBefore = screen.getAllByRole('option').map((btn) => btn.textContent);

      await user.click(screen.getByTestId('next-year-button'));

      const yearsAfter = screen.getAllByRole('option').map((btn) => btn.textContent);

      expect(yearsAfter).not.toEqual(yearsBefore);
    });

    it('should switch from month picker to year picker', async () => {
      const user = userEvent.setup();

      render(<Calendar mode="single" month={new Date(2025, 0, 1)} />);

      await user.click(screen.getByRole('button', { description: 'Select month' }));
      expect(screen.getByRole('listbox', { name: 'Month selection' })).toBeInTheDocument();

      await user.click(document.body);
      expect(screen.queryByRole('listbox', { name: 'Month selection' })).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { description: 'Select year' }));
      expect(screen.getByRole('listbox', { name: 'Year selection' })).toBeInTheDocument();
    });
  });

  describe('Caption', () => {
    it('keeps the month grid open when the parent re-renders', async () => {
      const user = userEvent.setup();
      const { rerender } = render(<Calendar mode="single" month={new Date(2025, 0, 1)} />);

      await user.click(screen.getByRole('button', { description: 'Select month' }));
      rerender(<Calendar mode="single" month={new Date(2025, 0, 1)} footer="Pick a date" />);

      expect(screen.getByRole('listbox', { name: 'Month selection' })).toBeInTheDocument();
    });

    it('names the month and year buttons by the text they show', () => {
      render(<Calendar mode="single" month={new Date(2025, 0, 1)} />);

      expect(screen.getByRole('button', { name: 'January' })).toHaveAccessibleDescription(
        'Select month',
      );
      expect(screen.getByRole('button', { name: '2025' })).toHaveAccessibleDescription(
        'Select year',
      );
    });

    it('describes the month and year buttons with monthCaptionAriaLabels', () => {
      render(
        <Calendar
          mode="single"
          month={new Date(2025, 0, 1)}
          locale={pl}
          monthCaptionAriaLabels={{ selectMonth: 'Wybierz miesiąc', selectYear: 'Wybierz rok' }}
        />,
      );

      expect(screen.getByRole('button', { name: 'styczeń' })).toHaveAccessibleDescription(
        'Wybierz miesiąc',
      );
      expect(screen.getByRole('button', { name: '2025' })).toHaveAccessibleDescription(
        'Wybierz rok',
      );
    });

    it('gives each header its own month button name', () => {
      render(<Calendar mode="single" numberOfMonths={2} month={new Date(2025, 0, 1)} />);

      expect(screen.getByRole('button', { name: 'January' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'February' })).toBeInTheDocument();
    });

    it('announces the month shown after navigation', async () => {
      const user = userEvent.setup();
      render(<Calendar mode="single" defaultMonth={new Date(2025, 0, 1)} />);
      const status = screen.getByRole('status');
      expect(status).toHaveTextContent('January 2025');

      await user.click(screen.getByRole('button', { name: 'Next month' }));

      expect(status).toHaveTextContent('February 2025');
    });

    it('announces every month shown at once', async () => {
      const user = userEvent.setup();
      render(<Calendar mode="single" numberOfMonths={2} defaultMonth={new Date(2025, 0, 1)} />);

      await user.click(screen.getByRole('button', { name: 'Next month' }));

      expect(screen.getByRole('status')).toHaveTextContent('February 2025, March 2025');
    });

    it('announces the month as formatCaption writes it', () => {
      render(
        <Calendar
          mode="single"
          month={new Date(2025, 0, 1)}
          formatters={{ formatCaption: (month) => `M${month.getMonth() + 1}` }}
        />,
      );

      expect(screen.getByRole('status')).toHaveTextContent('M1');
    });

    it('announces no month until the month to show is known', () => {
      const status = 'role="status"';

      expect(renderToString(<Calendar mode="single" />)).not.toContain(status);
      expect(
        renderToString(<Calendar mode="single" defaultMonth={new Date(2025, 0, 1)} />),
      ).toContain(status);
    });

    it('names the month and year popups by their default titles', async () => {
      const user = userEvent.setup();
      render(<Calendar mode="single" month={new Date(2025, 0, 1)} />);

      await user.click(screen.getByRole('button', { name: 'January' }));
      expect(screen.getByRole('dialog', { name: 'Select month' })).toBeInTheDocument();
      await user.keyboard('{Escape}');

      await user.click(screen.getByRole('button', { name: '2025' }));
      expect(screen.getByRole('dialog', { name: 'Select year' })).toBeInTheDocument();
    });

    it('names the month and year popups by the titles passed in', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          month={new Date(2025, 0, 1)}
          monthGridLabels={{ title: 'Pick a month' }}
          yearGridLabels={{ title: 'Pick a year' }}
        />,
      );

      await user.click(screen.getByRole('button', { name: 'January' }));
      expect(screen.getByRole('dialog', { name: 'Pick a month' })).toBeInTheDocument();
      await user.keyboard('{Escape}');

      await user.click(screen.getByRole('button', { name: '2025' }));
      expect(screen.getByRole('dialog', { name: 'Pick a year' })).toBeInTheDocument();
    });
  });

  describe('Locale', () => {
    it('names the month in the header in the locale', () => {
      render(<Calendar mode="single" month={new Date(2025, 0, 1)} locale={pl} />);

      expect(screen.getByRole('button', { description: 'Select month' })).toHaveTextContent(
        'styczeń',
      );
    });

    it('announces the month in the locale', () => {
      render(<Calendar mode="single" month={new Date(2025, 0, 1)} locale={pl} />);

      expect(screen.getByRole('status')).toHaveTextContent('styczeń 2025');
    });

    it('names the months in the month grid in the locale', async () => {
      const user = userEvent.setup();
      render(<Calendar mode="single" month={new Date(2025, 0, 1)} locale={pl} />);

      await user.click(screen.getByRole('button', { description: 'Select month' }));

      expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
        'sty',
        'lut',
        'mar',
        'kwi',
        'maj',
        'cze',
        'lip',
        'sie',
        'wrz',
        'paź',
        'lis',
        'gru',
      ]);
    });

    it('names the month and year in the header with the formatters', () => {
      render(
        <Calendar
          mode="single"
          month={new Date(2025, 0, 1)}
          formatters={{
            formatMonthDropdown: (month) => `M${month.getMonth() + 1}`,
            formatYearDropdown: (year) => `Y${year.getFullYear()}`,
          }}
        />,
      );

      expect(screen.getByRole('button', { description: 'Select month' })).toHaveTextContent('M1');
      expect(screen.getByRole('button', { description: 'Select year' })).toHaveTextContent('Y2025');
    });

    it('names the years in the year grid with formatYearDropdown', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          month={new Date(2025, 0, 1)}
          yearsPerPage={4}
          formatters={{ formatYearDropdown: (year) => `Y${year.getFullYear()}` }}
        />,
      );

      await user.click(screen.getByRole('button', { description: 'Select year' }));

      expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
        'Y2024',
        'Y2025',
        'Y2026',
        'Y2027',
      ]);
    });

    it('prefers months from monthGridLabels over the locale', async () => {
      const user = userEvent.setup();
      const months = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
      render(
        <Calendar
          mode="single"
          month={new Date(2025, 0, 1)}
          locale={pl}
          monthGridLabels={{ months }}
        />,
      );

      await user.click(screen.getByRole('button', { description: 'Select month' }));

      expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(months);
    });
  });

  describe('Navigation bounds', () => {
    afterEach(() => vi.useRealTimers());

    it('disables the previous arrows on startMonth', () => {
      render(
        <Calendar mode="single" month={new Date(2025, 0, 1)} startMonth={new Date(2025, 0, 1)} />,
      );

      expect(screen.getByRole('button', { name: 'Previous month' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      expect(screen.getByRole('button', { name: 'Previous year' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    });

    it('moves a year back no further than startMonth', async () => {
      const user = userEvent.setup();
      const onMonthChange = vi.fn();
      render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2025, 5, 1)}
          startMonth={new Date(2025, 2, 1)}
          onMonthChange={onMonthChange}
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Previous year' }));

      expect(onMonthChange).toHaveBeenCalledWith(new Date(2025, 2, 1));
    });

    it('moves a year forward no further than endMonth', async () => {
      const user = userEvent.setup();
      const onMonthChange = vi.fn();
      render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2025, 5, 1)}
          endMonth={new Date(2025, 8, 1)}
          onMonthChange={onMonthChange}
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Next year' }));

      expect(onMonthChange).toHaveBeenCalledWith(new Date(2025, 8, 1));
    });

    it('keeps the last of several months within endMonth', () => {
      render(
        <Calendar
          mode="single"
          numberOfMonths={2}
          defaultMonth={new Date(2025, 10, 1)}
          endMonth={new Date(2025, 11, 1)}
        />,
      );

      expect(screen.getByRole('button', { name: 'Next month' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      expect(screen.getByRole('button', { name: 'Next year' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    });

    it('disables months outside the bounds in the month grid', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2025, 5, 1)}
          startMonth={new Date(2025, 2, 1)}
          endMonth={new Date(2025, 9, 1)}
        />,
      );

      await user.click(screen.getByRole('button', { description: 'Select month' }));

      const disabled = screen
        .getAllByRole('option')
        .filter((option) => option.getAttribute('aria-disabled') === 'true')
        .map((option) => option.textContent);
      expect(disabled).toEqual(['Jan', 'Feb', 'Nov', 'Dec']);
    });

    it('disables years outside the bounds in the year grid', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2025, 5, 1)}
          startMonth={new Date(2020, 0, 1)}
          endMonth={new Date(2026, 11, 1)}
        />,
      );

      await user.click(screen.getByRole('button', { description: 'Select year' }));

      const enabled = screen
        .getAllByRole('option')
        .filter((option) => option.getAttribute('aria-disabled') !== 'true')
        .map((option) => option.textContent);
      expect(enabled).toEqual(['2020', '2021', '2022', '2023', '2024', '2025', '2026']);
    });

    it('disables year pages that hold no year within the bounds', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2025, 5, 1)}
          startMonth={new Date(2020, 0, 1)}
          endMonth={new Date(2026, 11, 1)}
        />,
      );

      await user.click(screen.getByRole('button', { description: 'Select year' }));

      expect(screen.getByRole('button', { name: 'Previous years' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      expect(screen.getByRole('button', { name: 'Next years' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    });

    it('shows a controlled month outside the bounds on the nearest bound', () => {
      render(
        <Calendar
          mode="single"
          month={new Date(2024, 0, 1)}
          startMonth={new Date(2025, 2, 1)}
          onMonthChange={() => {}}
        />,
      );

      expect(screen.getByRole('grid', { name: 'March 2025' })).toBeInTheDocument();
    });

    it('disables the previous arrows on a controlled month clamped to startMonth', () => {
      render(
        <Calendar
          mode="single"
          month={new Date(2024, 0, 1)}
          startMonth={new Date(2025, 2, 1)}
          onMonthChange={() => {}}
        />,
      );

      expect(screen.getByRole('button', { name: 'Previous month' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    });

    it('treats the deprecated fromMonth and toMonth as startMonth and endMonth', () => {
      render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2025, 0, 1)}
          fromMonth={new Date(2025, 0, 1)}
          toMonth={new Date(2025, 0, 1)}
        />,
      );

      expect(screen.getByRole('button', { name: 'Previous month' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      expect(screen.getByRole('button', { name: 'Next month' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    });

    it('treats the deprecated fromYear and toYear as the first and last month of those years', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2025, 5, 1)}
          fromYear={2020}
          toYear={2026}
        />,
      );

      await user.click(screen.getByRole('button', { description: 'Select year' }));

      const enabled = screen
        .getAllByRole('option')
        .filter((option) => option.getAttribute('aria-disabled') !== 'true')
        .map((option) => option.textContent);
      expect(enabled).toEqual(['2020', '2021', '2022', '2023', '2024', '2025', '2026']);
    });

    it('moves a picked year that lands before startMonth onto startMonth', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2021, 2, 1)}
          startMonth={new Date(2020, 5, 1)}
        />,
      );

      await user.click(screen.getByRole('button', { description: 'Select year' }));
      await user.click(screen.getByRole('option', { name: '2020' }));

      expect(screen.getByRole('grid', { name: 'June 2020' })).toBeInTheDocument();
      expect(screen.getByRole('button', { description: 'Select month' })).toHaveTextContent('June');
    });

    it('keeps the next-month arrow focused and focusable once it reaches endMonth', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2025, 0, 1)}
          endMonth={new Date(2025, 1, 1)}
        />,
      );

      screen.getByRole('button', { name: 'Next month' }).focus();
      await user.keyboard('{Enter}');

      const nextMonth = screen.getByRole('button', { name: 'Next month' });
      expect(nextMonth).toHaveFocus();
      expect(nextMonth).toBeEnabled();
    });

    it('does not move past endMonth from a disabled arrow', async () => {
      const user = userEvent.setup();
      const onMonthChange = vi.fn();
      render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2025, 0, 1)}
          endMonth={new Date(2025, 0, 1)}
          onMonthChange={onMonthChange}
        />,
      );

      screen.getByRole('button', { name: 'Next month' }).focus();
      await user.keyboard('{Enter}');

      expect(onMonthChange).not.toHaveBeenCalled();
    });

    it('does not pick a month outside the bounds from the month grid', async () => {
      const user = userEvent.setup();
      const onMonthSelect = vi.fn();
      render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2025, 5, 1)}
          endMonth={new Date(2025, 9, 1)}
          onMonthSelect={onMonthSelect}
        />,
      );

      await user.click(screen.getByRole('button', { description: 'Select month' }));
      screen.getByRole('option', { name: 'Dec' }).focus();
      await user.keyboard('{Enter}');

      expect(onMonthSelect).not.toHaveBeenCalled();
    });

    it('shows a month picked in the second header in that header', async () => {
      const user = userEvent.setup();
      render(<Calendar mode="single" numberOfMonths={2} defaultMonth={new Date(2025, 5, 1)} />);

      await user.click(screen.getAllByRole('button', { description: 'Select month' })[1]);
      await user.click(screen.getByRole('option', { name: 'Sep' }));

      expect(screen.getByRole('grid', { name: 'August 2025' })).toBeInTheDocument();
      expect(screen.getByRole('grid', { name: 'September 2025' })).toBeInTheDocument();
    });

    it('shows a month picked in the earlier header in that header with reverseMonths', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          numberOfMonths={2}
          reverseMonths
          defaultMonth={new Date(2025, 5, 1)}
        />,
      );

      await user.click(screen.getAllByRole('button', { description: 'Select month' })[1]);
      await user.click(screen.getByRole('option', { name: 'Sep' }));

      expect(screen.getByRole('grid', { name: 'September 2025' })).toBeInTheDocument();
      expect(screen.getByRole('grid', { name: 'October 2025' })).toBeInTheDocument();
    });

    it('shows a year picked in the second header in that header', async () => {
      const user = userEvent.setup();
      render(<Calendar mode="single" numberOfMonths={2} defaultMonth={new Date(2025, 5, 1)} />);

      await user.click(screen.getAllByRole('button', { description: 'Select year' })[1]);
      await user.click(screen.getByRole('option', { name: '2027' }));

      expect(screen.getByRole('grid', { name: 'June 2027' })).toBeInTheDocument();
      expect(screen.getByRole('grid', { name: 'July 2027' })).toBeInTheDocument();
    });

    it('keeps the month when years are picked in a timeZone west of the browser', async () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2026-12-15T12:00:00Z'));
      const user = userEvent.setup();
      render(<Calendar mode="single" timeZone="Pacific/Pago_Pago" />);

      await user.click(screen.getByRole('button', { description: 'Select year' }));
      await user.click(screen.getByRole('option', { name: '2027' }));
      await user.click(screen.getByRole('button', { description: 'Select year' }));
      await user.click(screen.getByRole('option', { name: '2028' }));

      expect(screen.getByRole('grid', { name: 'December 2028' })).toBeInTheDocument();
    });

    it('keeps a month picked in the second header in a timeZone east of the browser', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          numberOfMonths={2}
          timeZone="Pacific/Kiritimati"
          defaultMonth={new TZDate(2026, 6, 1, 'Pacific/Kiritimati')}
        />,
      );

      await user.click(screen.getAllByRole('button', { description: 'Select month' })[1]);
      await user.click(screen.getByRole('option', { name: 'Feb' }));

      expect(screen.getByRole('grid', { name: 'January 2026' })).toBeInTheDocument();
      expect(screen.getByRole('grid', { name: 'February 2026' })).toBeInTheDocument();
    });

    it('disables the months each header cannot show with two months shown', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          numberOfMonths={2}
          defaultMonth={new Date(2025, 0, 1)}
          startMonth={new Date(2025, 0, 1)}
          endMonth={new Date(2025, 11, 1)}
        />,
      );

      await user.click(screen.getAllByRole('button', { description: 'Select month' })[0]);
      expect(disabledOptions()).toEqual(['Dec']);
      await user.keyboard('{Escape}');

      await user.click(screen.getAllByRole('button', { description: 'Select month' })[1]);
      expect(disabledOptions()).toEqual(['Jan']);
    });

    it.each(['Pacific/Pago_Pago', 'Pacific/Kiritimati'])(
      'keeps the first and last month within the bounds enabled in %s',
      async (timeZone) => {
        const user = userEvent.setup();
        render(
          <Calendar
            mode="single"
            timeZone={timeZone}
            defaultMonth={new TZDate(2025, 5, 1, timeZone)}
            startMonth={new TZDate(2025, 2, 1, timeZone)}
            endMonth={new TZDate(2025, 9, 1, timeZone)}
          />,
        );

        await user.click(screen.getByRole('button', { description: 'Select month' }));

        expect(disabledOptions()).toEqual(['Jan', 'Feb', 'Nov', 'Dec']);
      },
    );

    it('reads startMonth and endMonth in a timeZone west of the browser', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          timeZone="Pacific/Pago_Pago"
          defaultMonth={new Date(2025, 2, 1)}
          startMonth={new Date(2025, 2, 1)}
          endMonth={new Date(2025, 9, 1)}
        />,
      );

      expect(screen.getByRole('grid', { name: 'February 2025' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Previous month' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );

      await user.click(screen.getByRole('button', { description: 'Select month' }));

      expect(disabledOptions()).toEqual(['Jan', 'Oct', 'Nov', 'Dec']);
    });

    it.each(['Pacific/Pago_Pago', 'Pacific/Kiritimati'])(
      'keeps every month of fromYear and toYear enabled for a TZDate in %s without timeZone',
      async (zone) => {
        const user = userEvent.setup();
        render(
          <Calendar
            mode="single"
            defaultMonth={new TZDate(2025, 5, 1, zone)}
            fromYear={2025}
            toYear={2025}
          />,
        );

        await user.click(screen.getByRole('button', { description: 'Select month' }));

        expect(disabledOptions()).toEqual([]);
      },
    );

    it('keeps the only month enabled when the range is shorter than numberOfMonths', async () => {
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          numberOfMonths={2}
          startMonth={new Date(2025, 5, 1)}
          endMonth={new Date(2025, 5, 1)}
        />,
      );

      await user.click(screen.getByRole('button', { description: 'Select month' }));
      expect(screen.getByRole('option', { name: 'Jun' })).not.toHaveAttribute('aria-disabled');
      await user.keyboard('{Escape}');

      await user.click(screen.getByRole('button', { description: 'Select year' }));
      expect(screen.getByRole('option', { name: '2025' })).not.toHaveAttribute('aria-disabled');
    });

    it('moves by keyboard into the last month of toMonth in a timeZone east of the browser', async () => {
      const timeZone = 'Pacific/Kiritimati';
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          timeZone={timeZone}
          selected={new TZDate(2025, 4, 31, timeZone)}
          toMonth={new Date(2025, 4, 31, 20)}
        />,
      );

      await user.click(screen.getByRole('button', { name: /May 31/ }));
      await user.keyboard('{ArrowRight}');

      expect(screen.getByRole('grid', { name: 'June 2025' })).toBeInTheDocument();
    });

    it('shows December of toYear in a timeZone west of the browser', async () => {
      const timeZone = 'Pacific/Pago_Pago';
      const user = userEvent.setup();
      render(
        <Calendar
          mode="single"
          timeZone={timeZone}
          defaultMonth={new TZDate(2025, 5, 1, timeZone)}
          fromYear={2025}
          toYear={2025}
        />,
      );

      await user.click(screen.getByRole('button', { description: 'Select month' }));
      await user.click(screen.getByRole('option', { name: 'Dec' }));

      expect(screen.getByRole('grid', { name: 'December 2025' })).toBeInTheDocument();
    });

    it('moves an open year page back within the bounds when endMonth narrows', async () => {
      const user = userEvent.setup();
      const props = {
        mode: 'single',
        defaultMonth: new Date(2025, 5, 1),
        startMonth: new Date(2000, 0, 1),
      } as const;
      const { rerender } = render(<Calendar {...props} endMonth={new Date(2100, 11, 1)} />);

      await user.click(screen.getByRole('button', { description: 'Select year' }));
      await user.click(screen.getByTestId('next-year-button'));
      await user.click(screen.getByTestId('next-year-button'));
      rerender(<Calendar {...props} endMonth={new Date(2030, 11, 1)} />);

      expect(screen.getByRole('option', { name: '2016' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: '2030' })).not.toHaveAttribute('aria-disabled');
    });

    it('pages back one page from a year page moved within the bounds', async () => {
      const user = userEvent.setup();
      const props = {
        mode: 'single',
        defaultMonth: new Date(2025, 5, 1),
        startMonth: new Date(2000, 0, 1),
      } as const;
      const { rerender } = render(<Calendar {...props} endMonth={new Date(2100, 11, 1)} />);

      await user.click(screen.getByRole('button', { description: 'Select year' }));
      await user.click(screen.getByTestId('next-year-button'));
      await user.click(screen.getByTestId('next-year-button'));
      rerender(<Calendar {...props} endMonth={new Date(2030, 11, 1)} />);
      await user.click(screen.getByTestId('prev-year-button'));

      expect(screen.getByRole('option', { name: '2000' })).toBeInTheDocument();
    });
  });

  describe('Snapshots', () => {
    it('should match snapshot for days view', () => {
      const { container } = render(<Calendar mode="single" month={new Date(2025, 0, 1)} />);

      expect(container).toMatchSnapshot();
    });

    it('should match snapshot for range mode', () => {
      const { container } = render(
        <Calendar
          mode="range"
          month={new Date(2025, 0, 1)}
          selected={{ from: new Date(2025, 0, 10), to: new Date(2025, 0, 15) }}
        />,
      );

      expect(container).toMatchSnapshot();
    });

    it('should match snapshot with footer', () => {
      const { container } = render(
        <Calendar mode="single" month={new Date(2025, 0, 1)} footer="Select a date" />,
      );

      expect(container).toMatchSnapshot();
    });
  });

  describe('Controlled vs uncontrolled month', () => {
    it('should update displayed month internally when uncontrolled', async () => {
      const user = userEvent.setup();

      render(<Calendar mode="single" selected={new Date(2025, 0, 1)} />);

      await user.click(screen.getByLabelText('Next month'));

      expect(screen.getByRole('button', { description: 'Select month' })).toHaveTextContent('Feb');
    });

    it('should not update displayed month internally when controlled', async () => {
      const user = userEvent.setup();
      const onMonthChange = vi.fn();

      render(<Calendar mode="single" month={new Date(2025, 0, 1)} onMonthChange={onMonthChange} />);

      await user.click(screen.getByLabelText('Next month'));

      expect(onMonthChange).toHaveBeenCalledTimes(1);
      expect(onMonthChange.mock.calls[0][0].getMonth()).toBe(1);
      expect(screen.getByRole('button', { description: 'Select month' })).toHaveTextContent('Jan');
    });

    it('should open on defaultMonth when uncontrolled', () => {
      render(<Calendar mode="single" defaultMonth={new Date(2025, 4, 15)} />);

      expect(screen.getByRole('button', { description: 'Select month' })).toHaveTextContent('May');
      expect(screen.getByRole('button', { description: 'Select year' })).toHaveTextContent('2025');
    });

    it('should navigate from defaultMonth when uncontrolled', async () => {
      const user = userEvent.setup();
      const onMonthChange = vi.fn();

      render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2025, 4, 15)}
          onMonthChange={onMonthChange}
        />,
      );

      await user.click(screen.getByLabelText('Next month'));

      expect(onMonthChange).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('button', { description: 'Select month' })).toHaveTextContent('Jun');
    });

    it('should prefer month over defaultMonth when controlled', () => {
      render(
        <Calendar
          mode="single"
          month={new Date(2025, 0, 1)}
          defaultMonth={new Date(2025, 4, 1)}
          onMonthChange={() => {}}
        />,
      );

      expect(screen.getByRole('button', { description: 'Select month' })).toHaveTextContent('Jan');
    });

    it('should open on the month of today when nothing is selected', () => {
      render(<Calendar mode="single" today={new Date(2024, 0, 10)} />);

      expect(screen.getByRole('grid', { name: 'January 2024' })).toBeInTheDocument();
    });

    it.each<[string, CalendarProps]>([
      ['selected', { mode: 'single', selected: new Date(2025, 5, 15) }],
      ['a selected range', { mode: 'range', selected: { from: new Date(2025, 5, 15) } }],
      ['several selected dates', { mode: 'multiple', selected: [new Date(2025, 5, 15)] }],
      ['defaultMonth', { mode: 'single', defaultMonth: new Date(2025, 5, 15) }],
      ['today', { mode: 'single', today: new Date(2025, 5, 15) }],
    ])('opens on the month of %s in a timeZone west of the browser', (_, props) => {
      render(<Calendar {...props} timeZone="Pacific/Pago_Pago" />);

      expect(screen.getByRole('grid', { name: 'June 2025' })).toBeInTheDocument();
    });

    it('opens on the month of several selected dates in a timeZone east of the browser', () => {
      const timeZone = 'Pacific/Kiritimati';
      render(
        <Calendar
          mode="multiple"
          timeZone={timeZone}
          selected={[new TZDate(2025, 5, 1, timeZone), new TZDate(2025, 5, 9, timeZone)]}
        />,
      );

      expect(screen.getByRole('grid', { name: 'June 2025' })).toBeInTheDocument();
    });

    it('should open on the earliest selected date in multiple mode', () => {
      render(
        <Calendar
          mode="multiple"
          selected={[new Date(2024, 5, 20), new Date(2024, 3, 2)]}
          today={new Date(2024, 0, 10)}
        />,
      );

      expect(screen.getByRole('grid', { name: 'April 2024' })).toBeInTheDocument();
    });
  });

  describe('Today', () => {
    afterEach(() => vi.useRealTimers());

    it('marks today in the timeZone, not the browser time zone', () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2026-12-04T12:00:00Z'));
      const { container } = render(<Calendar mode="single" timeZone="Pacific/Kiritimati" />);

      expect(container.querySelector('[data-today]')).toHaveAttribute('data-day', '2026-12-05');
    });

    it('moves today at midnight on a day that started an hour late', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-09-06T15:00:00-03:00'));
      const { container } = render(<Calendar mode="single" timeZone="America/Santiago" />);

      act(() => vi.advanceTimersByTime((9 * 60 + 1) * 60 * 1000));

      expect(container.querySelector('[data-today]')).toHaveAttribute('data-day', '2026-09-07');
    });

    it('keeps the month it opened on when today moves into the next month', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 0, 31, 23, 59));
      render(<Calendar mode="single" />);

      act(() => vi.advanceTimersByTime(2 * 60 * 1000));

      expect(screen.getByRole('grid', { name: 'January 2026' })).toBeInTheDocument();
    });

    it('keeps the month it showed within startMonth when startMonth is removed later', () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 0, 31, 12));
      const { rerender } = render(<Calendar mode="single" startMonth={new Date(2026, 1, 1)} />);

      rerender(<Calendar mode="single" />);

      expect(screen.getByRole('grid', { name: 'February 2026' })).toBeInTheDocument();
    });

    it('keeps the month it showed within startMonth when it opened on defaultMonth', () => {
      const { rerender } = render(
        <Calendar
          mode="single"
          defaultMonth={new Date(2026, 1, 1)}
          startMonth={new Date(2026, 2, 1)}
        />,
      );

      rerender(<Calendar mode="single" defaultMonth={new Date(2026, 1, 1)} />);

      expect(screen.getByRole('grid', { name: 'March 2026' })).toBeInTheDocument();
    });
  });
});

describe('data-slot', () => {
  it('marks each part with data-slot', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Calendar mode="single" month={new Date(2025, 0, 1)} footer="Pick a date" />,
    );

    expect(container.querySelector('[data-slot="calendar"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="calendar-month-caption"]')).toBeInTheDocument();
    expect(screen.getByText('Pick a date')).toHaveAttribute('data-slot', 'calendar-footer');

    await user.click(screen.getByRole('button', { description: 'Select month' }));
    expect(screen.getByRole('listbox', { name: 'Month selection' })).toHaveAttribute(
      'data-slot',
      'calendar-month-grid',
    );
  });

  it('marks the year grid with data-slot', async () => {
    const user = userEvent.setup();
    render(<Calendar mode="single" month={new Date(2025, 0, 1)} />);

    await user.click(screen.getByRole('button', { description: 'Select year' }));
    expect(screen.getByRole('listbox')).toHaveAttribute('data-slot', 'calendar-year-grid');
  });
});
