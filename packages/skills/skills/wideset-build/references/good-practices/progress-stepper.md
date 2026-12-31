# ProgressStepper

## When to use

- Multi-step flows done in order: checkout, onboarding, a wizard inside a `Modal` or page.
- When each step needs a visible title (and optionally a caption).

## When not to use

- Compact progress without step titles → `ProgressTracker`.
- Progress of a single task or upload → `ProgressBar`.
- Sections the user may visit in any order → `Tabs`.

## Do / Don't

- Do keep `activeStep` in your state and change it in `onStepChange` and on Next / Back.
- Do validate before moving forward; the stepper does not block navigation.
- Don't use it as primary navigation between unrelated pages.
- Don't use the `steps` array: it is deprecated. Map your data to `ProgressStepper.Step`.

## Gotchas

- `activeStep` is 0-based; the first step is `0`.
- Every `ProgressStepper.Step` needs `step` and `title`. It takes `status`, `orientation`,
  the click handler and its lock from the root unless you set them on the step. `disabled={false}` on
  a step after the active one makes it clickable; it does not undo `disabled` on the root.
- A `ProgressStepper.Step` outside a `ProgressStepper` throws.
- `onStepChange` only reports a click; nothing moves until you update `activeStep`.
- `ProgressStepper.Icon` is the numbered dot; you rarely need it outside a custom step.
