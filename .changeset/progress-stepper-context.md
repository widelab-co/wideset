---
'@wideset/react': minor
'@wideset/skills': patch
---

`ProgressStepper.Step` works in a Server Component and inside a component of your own: it reads the active step, the connecting line and `onStepChange` from the stepper instead of being cloned. A composed step now also takes `status`, `orientation` and `disabled` from the stepper, so `step` and `title` are enough. Props set on the step still win.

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

**Breaking:** composed steps now follow the stepper's `disabled` and `allStepsClickable`; before, both were ignored. Steps after the active one can no longer be clicked unless you set `allStepsClickable`. To keep one step clickable, set `disabled={false}` on it.

```tsx
// before: steps stayed clickable
<ProgressStepper disabled onStepChange={setStep}>
  <ProgressStepper.Step step={0} title="Account" orientation="horizontal" status="active" />
</ProgressStepper>

// after
<ProgressStepper disabled onStepChange={setStep}>
  <ProgressStepper.Step step={0} title="Account" disabled={false} />
</ProgressStepper>
```
