# Meter

## When to use

- Usage against a plan limit or quota: seats, storage, API calls, credits.
- An amount growing toward a goal: money raised, hours logged, a score.
- A compact reading in a table row or sidebar (`type="circle"`).

## When not to use

- A task the system is running and the user waits for (upload, import, export) → `ProgressBar`.
  Task or measurement decides the component: a meter can sit still for weeks, nothing is running.
- Progress through steps → `ProgressTracker` or `ProgressStepper`.
- A state with no amount (Active, Over quota) → `StatusBadge`.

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
