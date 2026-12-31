# wideset

## 1.3.0

### Minor Changes

- 132c93c: `wideset add` keeps `styles/wideset.css` in step with the components it adds. It updates the file when you have not edited it and no installed component needs the old one. Otherwise it keeps it and, when components lack classes, names them and prints the command that updates them. A stylesheet installed before this release is not updated by itself the first time, because `add` cannot tell whether you edited it: in a terminal you are asked, elsewhere it is kept. Without a terminal (CI, agents), and with the new `--yes`, `add` keeps the files you changed and installs the rest; before, it stopped at the first such file, installed almost nothing and still reported success. When a new component uses shared files you already have and they differ from the registry's version, `add` lists them and prints the command that updates them, because the project may not compile.

## 1.2.0

### Patch Changes

- 9c5f813: `wideset init` links to the font instructions on wideset.co when it cannot add the font, instead of the retired workers.dev address.

## 1.1.0

### Minor Changes

- ad3e684: Install complete Wideset screens and panels with `wideset add block-<id>` and discover them with `wideset list`.
- 8f467b6: `wideset init` adds variable Inter as the page font by default; `--no-font` keeps your own.

## 1.0.0

First public release.
