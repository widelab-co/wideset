---
name: Meter
import: import { Meter } from '@wideset/react'
group: feedback
status: stable
parts: [Meter, MeterHeader, MeterLabel, MeterValue, MeterTrack, MeterDescription]
related: [ProgressBar, StatusBadge, InlineAlert]
docs: https://wideset.co/components/meter
storybook: components-meter--default
---

# Meter

> A measured amount against a limit or a goal: storage used, seats assigned, money raised.

## When to use

- Usage against a plan limit or quota: seats, storage, API calls, credits.
- An amount growing toward a goal: money raised, hours logged, a score.
- A compact reading in a table row or sidebar (`type="circle"`).

## When not to use

- A task the system is running and the user waits for (upload, import, export) → `ProgressBar`.
  Task or measurement decides the component: a meter can sit still for weeks, nothing is running.
- Progress through steps → `ProgressTracker` or `ProgressStepper`.
- A state with no amount (Active, Over quota) → `StatusBadge`.

## Anatomy

```tsx
// Bar: header (label + value) above, description below
<Meter value={64} max={100} aria-valuetext="64 of 100 GB">
  <Meter.Header>
    <Meter.Label>Storage</Meter.Label>
    <Meter.Value formatValue={(value, max) => `${value} of ${max} GB`} />
  </Meter.Header>
  <Meter.Track />
  <Meter.Description>Uploads pause at the limit</Meter.Description>
</Meter>

// Circle: value + ring, no visible label
<Meter type="circle" status="warning" value={92} aria-label="API calls, close to the monthly limit">
  <Meter.Value />
  <Meter.Track />
</Meter>
```

The root carries `role="meter"`, the value, `ref`, `className` and `aria-*`. Parts read `value`,
`max`, `status` and `type` from it:

- `Meter.Header`: the row holding Label and Value (bar).
- `Meter.Label`: the visible label; names the meter (`aria-labelledby`) unless the root has its own
  `aria-label` or `aria-labelledby`.
- `Meter.Value`: the percentage; `formatValue(value, max)` or children replace it.
- `Meter.Track`: the bar and its fill, or the ring, coloured by `status`.
- `Meter.Description`: helper text coloured by `status`; describes the meter.

## Choosing props

| Prop                | Value               | Use for                                                              |
| ------------------- | ------------------- | -------------------------------------------------------------------- |
| `type`              | `bar` (default)     | Full width of its container, with label and description.             |
|                     | `circle`            | Compact ring where a bar does not fit; keeps the ring always.        |
| `status`            | `neutral` (default) | A normal reading.                                                    |
|                     | `warning`           | Close to a limit.                                                    |
|                     | `error`             | Over a limit, or at a hard limit that blocks something.              |
|                     | `success`           | A goal reached.                                                      |
| `value`, `max`      | numbers             | The amount and the limit or goal; `max` is above `0`, default `100`. |
| `Value.formatValue` | function            | Units: `(value, max) => \`${value} of ${max} GB\``.                  |
| `aria-valuetext`    | string              | What a screen reader says, when not the percentage.                  |

## States

- Whether more is good or bad decides `status`, not the component. The application sets it by
  its own thresholds: a quota goes `neutral` → `warning` near the limit → `error` over it; a goal
  goes `neutral` → `success` at or over it. Reaching `max` does not change `status` by itself.
- Over the range: the fill stops at full and `aria-valuenow` at `max`, while `Meter.Value` and
  `formatValue` get the real amount ("120%"), and `aria-valuetext` defaults to it.
- `value` must be a finite number. A negative or missing one renders `0`; `NaN` and `Infinity`
  render `0` and warn in the console.
- `max` must be a finite number above `0`. Anything else falls back to `100` and warns in the
  console, so for a quota of 0 or an unlimited one show text instead of a meter.

## Content

- Label: what is measured, as a noun: "Storage", "Seats", "Raised".
- Description: the amount with units and, near or over a limit, what happens and what to do:
  "92,000 of 100,000 calls this month. Calls stop at the limit."
- Remaining or used is content, not API: pick what the fill measures and say it in the label
  ("Storage used", "Credits left"). Keep one direction per screen.

## Accessibility

- Name it: `Meter.Label` on a bar, `aria-label` on a circle. There is no fallback name; an
  unnamed meter warns in the console.
- A meter without a description needs an `aria-label` that states the meaning of any non-neutral
  status ("API calls, close to the monthly limit").
- Server-rendered HTML already links `Meter.Label` and `Meter.Description`. A part given its own
  `id` is linked only after hydration; to link it in that HTML too, pass the same id as
  `aria-labelledby` or `aria-describedby` on the meter.
- `Meter.Value` text is visual only. Screen readers hear the percentage; when `formatValue` or
  children show something else, set the same text as `aria-valuetext` on the meter.
- Only text goes inside: a meter's children are presentational, so a screen reader may not reach
  a link or a button there. Put "Upgrade" next to the meter.
- An error description is not an alert: a reading is not an event. If going over a limit must
  interrupt, show an `InlineAlert` next to it.

## Do / Don't

```tsx
// Do: the app picks the status from its own thresholds, and the description explains it
const status = used >= limit ? 'error' : used / limit >= 0.9 ? 'warning' : 'neutral';
const notes = {
  neutral: '',
  warning: ' Invites stop at the limit.',
  error: ' Add seats to invite more people.',
};

{limit > 0 ? (
  <Meter status={status} value={used} max={limit}>
    <Meter.Header>
      <Meter.Label>Seats</Meter.Label>
      <Meter.Value />
    </Meter.Header>
    <Meter.Track />
    <Meter.Description>
      {used} of {limit} seats assigned.{notes[status]}
    </Meter.Description>
  </Meter>
) : (
  <p>Your plan has no seats.</p>
)}

// Don't: a meter for a running task
<Meter value={uploaded} max={total} aria-label="Uploading files" />   // → ProgressBar

// Don't: a coloured circle whose name hides the warning
<Meter type="circle" status="warning" value={92} aria-label="API calls" />

// Don't: a link or button inside the meter → put it next to the meter
<Meter.Description>Over your plan. <a href="/plans">Upgrade</a></Meter.Description>
```

## Gotchas

- `status` is not computed from `value`; nothing turns amber or green on its own.
- Header, Label and Description are for the bar; the circle composes Value and Track only.
- One Label and one Description per meter: they take a generated `id` each, so a second one with
  text repeats it.
- Children replace the default track: once you pass any, include `Meter.Track` yourself.
- `className` and `ref` go to the root; constrain the container's width, not the bar.

## API

Full props: `https://wideset.co/components/meter.md` · Types:
`packages/design-system/src/components/meter/Meter.types.ts`
