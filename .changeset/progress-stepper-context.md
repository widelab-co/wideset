---
'@wideset/react': minor
'@wideset/skills': patch
---

`ProgressStepper.Step` works in a Server Component and inside a component of your own: it reads the active step, the connecting line and `onStepChange` from the stepper instead of being cloned. A composed step now also takes `status` and `orientation` from the stepper, so `step` and `title` are enough. A `status` or `orientation` set on the step still wins.

The `steps` array is deprecated and still works. Render a `ProgressStepper.Step` for each step instead:

```tsx
// before
<ProgressStepper activeStep={step} steps={[{ title: 'Account' }, { title: 'Billing' }]} />

// after
<ProgressStepper activeStep={step}>
  <ProgressStepper.Step step={0} title="Account" />
  <ProgressStepper.Step step={1} title="Billing" />
</ProgressStepper>
```

**Breaking**, for steps you render yourself:

- They follow the stepper's `disabled` and `allStepsClickable`; before, both were ignored. A disabled stepper disables every step. Steps after the active one can't be clicked unless you set `allStepsClickable`, or `disabled={false}` on that step.
- Steps after the active one are now muted. `activeStep` defaults to 0, so a stepper that only sets `status` by hand mutes every step but the first, also the one with `status="active"`. Set `activeStep` and drop the manual statuses.
- A `ProgressStepper.Step` outside a `ProgressStepper` throws.

```tsx
// before
<ProgressStepper>
  <ProgressStepper.Step step={0} title="Account" orientation="horizontal" status="completed" />
  <ProgressStepper.Step step={1} title="Billing" orientation="horizontal" status="active" />
</ProgressStepper>

// after
<ProgressStepper activeStep={1}>
  <ProgressStepper.Step step={0} title="Account" />
  <ProgressStepper.Step step={1} title="Billing" />
</ProgressStepper>
```
