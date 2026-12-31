# Calendar

## When to use

- The calendar is part of the page: a scheduling side panel, a booking step, a dashboard filter
  that stays open.
- Inside your own popover or panel when neither picker fits.

## When not to use

- A form field that opens a calendar → `DatePicker` (one date) or `DateRangePicker` (a span).
- A time of day → `TimePicker`.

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
- In a CommonJS project with TypeScript's `module` set to `node16` or later, import `locale` from
  `date-fns/locale`: the one from `react-day-picker/locale` is a type error there, in
  `DateRangePicker` too. Translate "Today" and "selected", which screen readers announce, with
  `labels.labelDayButton`.
- DOM hook: `data-slot="calendar"`.
