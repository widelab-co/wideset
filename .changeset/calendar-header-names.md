---
'@wideset/react': minor
---

`Calendar`, `DatePicker` and `DateRangePicker`: the header's month and year buttons are named by the text they show ("December", "2026"), the month is announced when it changes, and the month and year popups have names.

**Breaking:** `monthCaptionAriaLabels.selectMonth` and `selectYear` on `Calendar` now set these buttons' description, not their name. Apps need no change; tests that find the buttons by "Select month" or "Select year", or by your own text for them, do:

```tsx
// before
screen.getByRole('button', { name: 'Select month' });

// after: by the text shown, or by the description
screen.getByRole('button', { name: 'December' });
screen.getByRole('button', { description: 'Select month' });
```

`getByText('Select month')` now also matches that hidden description, and `getByRole('status')` the calendar's announcement.
