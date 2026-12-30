---
'@wideset/react': patch
---

`Calendar`, `DatePicker` and `DateRangePicker`: the month and year buttons in the calendar header are now named by the text they show ("December", "2026"), so screen readers read the month and voice control finds the button. "Select month" and "Select year" (`monthCaptionAriaLabels.selectMonth` and `selectYear`) are now their descriptions: a test that finds a button by that name should look for the visible text, or for the description. The month shown is announced when it changes, and the month and year popups are named by their titles.
