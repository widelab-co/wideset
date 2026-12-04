# DateRangePicker

## When to use

- Reporting and analytics filters: "Last week", "This month", or a custom span.
- Booking flows where the user picks a start and an end day.

## When not to use

- One date → `DatePicker`.
- A range picker that stays visible on the page → `Calendar` with `mode="range"`.
- Times within a day → two `TimePicker`s (`mode="from"` and `mode="to"`).

## Do / Don't

```tsx
// Do: control range and preset together
const [range, setRange] = useState<{ from?: string; to?: string } | null>(null);
const [preset, setPreset] = useState<keyof typeof dateRangePresetLabels>('thisMonth');

<DateRangePicker
  aria-label="Report period"
  showDatePresets
  selected={range}
  activeDatePreset={preset}
  weekStartsOn={1}
  onSelect={(next, nextPreset) => {
    setRange(next ?? null);
    if (nextPreset) setPreset(nextPreset);
  }}
/>;
```

- Don't pass `defaultSelected` and `defaultDatePreset` together; the types reject it.
- Don't pass `Date` objects; both ends are ISO `yyyy-MM-dd` strings.
- Don't clear a controlled range with `selected={undefined}`: that makes the field uncontrolled.
  Pass `null`.

## Gotchas

- `onSelect` fires once the range is complete (the second click) or when a preset is picked, not on
  the first click. After a complete range, the next click starts a new one.
- `onSelect` reports how the range was picked: a span picked in the calendar is `'custom'` even
  when it equals a preset.
- A preset closes the popup; a hand-picked range leaves it open so the user can adjust it.
- Preset ranges are worked out from `today` (the viewer's date unless the prop is set). Week
  presets start on the calendar grid's first day: Monday with `ISOWeek` or `broadcastCalendar`, else
  `weekStartsOn`, else the `locale`'s (Sunday for the default en-US).
- With `defaultDatePreset` the field shows the preset's label from the first render; its range is
  worked out from the viewer's date after hydration, since a server cannot know it. Pass `today`
  when the page knows that date on the server.
- A controlled `activeDatePreset` other than `custom` wins over `selected` in the field's text.
- Default display format differs from `DatePicker` (`MM/dd/yy` vs `MM.dd.yyyy`); set `dateFormat`
  on both when they appear together.
- `disabledDates` blocks days; `disabled` disables the whole field.
- `className` and `ref` go to the trigger button. DOM hook: `data-slot="date-range-picker"`.
