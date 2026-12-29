---
'wideset': minor
'@wideset/skills': patch
---

`wideset add` keeps `styles/wideset.css` in step with the components it adds. It updates the file when you have not edited it and no installed component needs the old one. Otherwise it keeps it, names the components that lack classes, and prints the command that updates them. Without a terminal (CI, agents), and with the new `--yes`, `add` keeps the files you changed and installs the rest; before, it stopped at the first such file, installed almost nothing and still reported success.
