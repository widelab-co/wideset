---
'@wideset/react': patch
---

`Calendar`, `DatePicker` and `DateRangePicker`: the header's month and year buttons are named by the text they show ("December", "2026"), the month is announced when it changes, and the month and year popups have names.

`monthCaptionAriaLabels.selectMonth` and `selectYear` on `Calendar` now set these buttons' description, not their name.

In tests, find these buttons by their visible text or by the description "Select month" / "Select year", which was their name. `getByText('Select month')` now also matches that hidden description, and `getByRole('status')` the calendar's announcement.
