---
'wideset': minor
'@wideset/skills': patch
---

`wideset add` updates `styles/wideset.css` for the components it adds, unless you may have edited the file or an installed component needs the old one; then it keeps the file and, if classes are missing, prints the command that updates it. Without a terminal, or with the new `--yes`, it keeps the files you changed and installs the rest instead of stopping. It also lists kept shared files that differ from the registry when a file it wrote uses them.
