# wideset

The [Wideset](https://github.com/widelab-co/wideset) CLI. It copies Wideset components and blocks into your
React project as source you own, and adds the Wideset agent skills and rules. It is a thin layer
over the [shadcn CLI](https://ui.shadcn.com/docs/cli) and works in Vite and Next.js projects with
TypeScript, with Tailwind CSS v4 or without Tailwind. On Tailwind v3, which Wideset does not support,
`init` stops before it changes anything, as long as the app lists `tailwindcss` in its own
`package.json`.

```bash
npx wideset init                 # once: components.json, @/* alias, stylesheet import
npx wideset add button select    # any components, with what they depend on
npx wideset add block-calendar   # a starting screen with its components and styles
npx wideset list                 # components and blocks you can add
npx wideset skills               # agent skills in .agents/skills, rules in AGENTS.wideset.md
npx wideset info --json          # how this project uses Wideset, for agents
```

`init` writes `components.json`, adds the `@/*` path alias to `tsconfig` (and, for Vite, to
`vite.config.ts`), adds the Wideset stylesheet and imports it in `main.tsx` or `app/layout.tsx`.
It also adds Inter as the page font (`styles/wideset-font.css`, self-hosted through Fontsource);
pass `--no-font` to keep your own, or edit or remove that file later. A project that already
has a `components.json` is left alone.
In a project that already uses shadcn it keeps your `components.json` and only registers the
`@wideset` namespace. Files land in `components/ui/wideset/`, `lib/wideset/` and `hooks/wideset/`.

`add` never replaces a file you changed without your consent. In a terminal it asks, and answering `y`
replaces the file, your edits included. In CI, in an agent's shell or with `--yes` it keeps your file
and installs the rest. `--overwrite` replaces every file without asking. All components share one
compiled stylesheet, `styles/wideset.css`. `add` updates it when you have not edited it and no
installed component needs the old one. Otherwise it keeps the file and, when components lack classes,
names them and prints the command that updates them. That command uses `--overwrite`, which also
replaces the shared files those components depend on. The check reads class names from the source, so
it can miss one that is put together at runtime: look over your components after an update.

Components also share code, such as `lib/wideset/icon.types.ts` or another component. When `add`
keeps such a file, a new component uses it and it differs from the registry's version, `add` lists it:
it may be from an older release, and the project may not compile. The same command updates it.

Blocks land under `blocks/wideset/<id>/` relative to the project's source directory. Import
the default export from `@/blocks/wideset/<id>`. Browse the install commands and files in
[Blocks](https://wideset.co/blocks). `npx wideset add --all` installs the component catalog.

`npx wideset --help` lists every option, among them `--dry-run`, `--no-font` and
`--registry <url>`.

Prefer updates through semver to owning the code? Install
[`@wideset/react`](https://www.npmjs.com/package/@wideset/react) instead. The
[Installation guide](https://wideset.co/docs/installation) covers both, and calling the shadcn
CLI yourself.

## License

[Apache License 2.0](LICENSE), with a [`NOTICE`](NOTICE) file to keep with any copy you
redistribute.
