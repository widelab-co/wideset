---
'@wideset/react': patch
---

`Card` (bordered), `Modal`, `Sidepanel`, `StatusModal`, `Popup` and the pop-ups built on it (`ComboBox`, `DatePicker`, `DateRangePicker`, `FilterButton`) set their own text color (`text-ws-static-base`) next to their background. Their content used to inherit the page's color, which made it unreadable on a page with light text, such as the `create-next-app` template when the system is dark. Content that relied on the inherited color takes the token now; set `className` to change it.
