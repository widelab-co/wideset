---
name: ProgressStepper
import: import { ProgressStepper } from '@wideset/react'
group: navigation
status: stable
parts: [ProgressStepper, ProgressStepperStep, ProgressStepperIcon]
related: [ProgressTracker, ProgressBar, Tabs]
docs: https://wideset.co/components/progress-stepper
storybook: components-progressstepper--default
---

# ProgressStepper

> Show which named step of an ordered workflow the user is on, and let them go back to one.

## When to use

- Multi-step flows done in order: checkout, onboarding, a wizard inside a `Modal` or page.
- When each step needs a visible title (and optionally a caption).

## When not to use

- Compact progress without step titles → `ProgressTracker`.
- Progress of a single task or upload → `ProgressBar`.
- Sections the user may visit in any order → `Tabs`.

## Anatomy

One `ProgressStepper.Step` per step; statuses are computed from `activeStep`.

```tsx
<ProgressStepper activeStep={step} onStepChange={setStep}>
  <ProgressStepper.Step step={0} title="Account" caption="Your details" />
  <ProgressStepper.Step step={1} title="Billing" caption="Plan and card" />
  <ProgressStepper.Step step={2} title="Review" caption="Confirm and pay" />
</ProgressStepper>
```

## Choosing props

| Prop                | Value                                 | Use for                                                                                       |
| ------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------- |
| `orientation`       | `horizontal` (default)                | Above a full-width form; three to five short titles.                                          |
|                     | `vertical`                            | A side column next to the form; more steps or longer captions.                                |
| `activeStep`        | 0-based index                         | Earlier steps become `completed`, later `incomplete`. The number of steps marks all complete. |
| `status` (per step) | `error`                               | Flag a step the user must go back and fix; overrides the computed status.                     |
|                     | `completed` / `active` / `incomplete` | Manual override; normally leave it to `activeStep`.                                           |
| `allStepsClickable` | boolean                               | Allow jumping ahead to future steps (default: only past and active).                          |
| `disabled`          | boolean                               | Read-only stepper; no step can be clicked.                                                    |

## States

- Step status: `completed`, `active`, `incomplete`, `error`.
- Clickable steps (past, active, or all with `allStepsClickable`) report through `onStepChange`.
- Disabled: whole stepper via `disabled`, or future steps by default.

## Content

- Titles are short nouns for the step ("Billing"), sentence case, unique within the stepper.
- Captions are optional, one short line; use the same pattern on every step or none.
- Horizontal: keep to about five steps; beyond that go vertical.

## Accessibility

- Renders an ordered list, so the step count is announced; the active step has
  `aria-current="step"`.
- An `error` status is visual; say what failed in the form itself.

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

## API

Full props: `https://wideset.co/components/progress-stepper.md` · Types:
`packages/design-system/src/components/progress-stepper/ProgressStepper.types.ts`
