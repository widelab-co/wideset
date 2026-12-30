---
name: Calendar
import: import { Calendar } from '@wideset/react'
group: date-time
status: stable
parts: [Calendar]
related: [DatePicker, DateRangePicker, Popup]
docs: https://wideset.co/components/calendar
storybook: components-calendar--default
---

# Calendar

> An always-visible month grid for picking a date, several dates or a range.

## When to use

- The calendar is part of the page: a scheduling side panel, a booking step, a dashboard filter
  that stays open.
- Inside your own popover or panel when neither picker fits.

## When not to use

- A form field that opens a calendar → `DatePicker` (one date) or `DateRangePicker` (a span).
- A time of day → `TimePicker`.

## Anatomy

A single component built on `react-day-picker`; it accepts its `DayPickerProps` (`mode`,
`selected`, `onSelect`, `disabled`, `numberOfMonths`, `weekStartsOn`, `locale`, …). The header has
previous/next buttons and separate month and year buttons that open month and year grids.

```tsx
const [day, setDay] = useState<Date | undefined>();

<Calendar mode="single" selected={day} onSelect={setDay} footer="Weekends are closed." />;
```

## Choosing props

| Prop                                       | Value                                | Use for                                                                 |
| ------------------------------------------ | ------------------------------------ | ----------------------------------------------------------------------- |
| `mode`                                     | `single`                             | one day; `selected` is a `Date`                                         |
|                                            | `range`                              | start then end; `selected` is `{ from, to }` of `Date`s                 |
|                                            | `multiple`                           | several separate days; `selected` is `Date[]`                           |
| `disabled`                                 | dates, ranges or matchers            | days that cannot be picked: `{ before: date }`, `{ dayOfWeek: [0, 6] }` |
| `showOutsideDays`                          | `false` (default)                    | each month reads as one block                                           |
|                                            | `true`                               | ranges that often cross into the next month                             |
| `footer`                                   | node                                 | why days are disabled, or the current selection                         |
| `month` / `defaultMonth` / `onMonthChange` | `Date`                               | control which month is shown                                            |
| `startMonth` / `endMonth`                  | `Date`                               | limit navigation: the arrows and the month and year grids stop there    |
| `onMonthSelect` / `onYearSelect`           | `(month) => void` / `(year) => void` | react to the header's month and year grids                              |
| `yearsPerPage`                             | number, default `16`                 | years per page in the year grid                                         |

## States

- Days: default, hover, today, selected, in range, disabled, outside (when shown). Disabled days
  cannot be picked and the keyboard skips them.
- The calendar opens on `month` when set, else `defaultMonth`, else the month of the selected
  date (the earliest one in `multiple` mode), else today's month, then follows navigation, within
  `startMonth` and `endMonth` when set.
- Header arrows, months and years outside `startMonth`–`endMonth` are disabled. With
  `numberOfMonths` above 1, each header shows the month or year picked in it and disables the ones
  it cannot show.

## Content

- When the reason for disabled days is not obvious, say it in `footer` ("Weekends are closed.").
- Pass `locale` for day and month names; the header and the month grid follow it. Translate the
  remaining labels with `monthCaptionAriaLabels`, `monthGridLabels` (`title`, `ariaLabel`, and
  `months`, which replaces the locale's month names) and `yearGridLabels`.
- To write the header's month or year differently, pass `formatters.formatMonthDropdown` or
  `formatters.formatYearDropdown`; the year grid uses `formatYearDropdown` too. Pass
  `formatters.formatCaption` with them: it writes the month for the screen reader announcement.

## Accessibility

- Arrow keys move between days; disabled days are skipped.
- The month and year buttons are named by the text they show ("December", "2026"). `selectMonth`
  and `selectYear` in `monthCaptionAriaLabels` describe what they do, and the `title` in
  `monthGridLabels` and `yearGridLabels` names the popup each one opens.
- The navigation buttons are icon-only and named by `prevMonth`, `nextMonth`, `prevYear` and
  `nextYear` in `monthCaptionAriaLabels`.
- When the month shown changes, the header announces it to screen readers, as
  `formatters.formatCaption` writes it (by default the month and year in `locale`). With
  `numberOfMonths` above 1, one announcement lists every month shown.
- Arrows, months and years outside `startMonth`–`endMonth` are `aria-disabled`, not `disabled`:
  they keep focus when a bound is reached and are announced as unavailable.

## Do / Don't

```tsx
// Do: range state shaped as react-day-picker expects
type Range = { from: Date | undefined; to?: Date };
const [range, setRange] = useState<Range | undefined>();

<Calendar mode="range" selected={range} onSelect={setRange} />;
```

```tsx
// Don't: ISO strings (that is the DatePicker contract)
<Calendar mode="single" selected="2026-11-03" />
// Do
<Calendar mode="single" selected={new Date(2026, 10, 3)} onSelect={setDay} />
```

- Don't build a field + popover around `Calendar` for a form → `DatePicker` already is one.

## Gotchas

- `Calendar` works with `Date` objects; `DatePicker` and `DateRangePicker` work with ISO strings.
- Without `mode` nothing can be selected.
- A server cannot know the viewer's date, so without `today` the today marker appears after
  hydration, in the viewer's time zone. With a month to show (`selected`, `month`, `defaultMonth`)
  the server HTML holds the full grid; without one it holds an empty grid until then. A page that
  knows the viewer's date on the server (a dynamic route reading the time zone from a cookie)
  passes it as `today`.
- Here `disabled` blocks days; on the pickers the same rule is `disabledDates`.
- `className` goes on the calendar's root; `classNames` merges per-part overrides, which restyle
  the component and drift from Figma: avoid them.
- DOM hook: `data-slot="calendar"`.

## API

Full props: `https://wideset.co/components/calendar.md` · Types:
`packages/design-system/src/components/calendar/Calendar.types.ts` (plus `DayPickerProps` from
`react-day-picker`)
