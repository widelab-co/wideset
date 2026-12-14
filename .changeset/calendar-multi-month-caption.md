---
'@wideset/react': patch
---

`Calendar` with `numberOfMonths` above 1: a month or year picked in a later month's header now shows in that header (it showed in the first one), and each header disables the months it cannot show within `startMonth` and `endMonth`.
