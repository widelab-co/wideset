#!/usr/bin/env node
// Fails when a branch changes code that ships to consumers and adds no changeset.
// Used by CI (PRs into develop) and by the pre-push hook, so both apply the same rule.
//
//   node scripts/check-changeset.mjs <base> [head]     e.g. origin/develop HEAD
//
// "Ships to consumers" = a file under packages/design-system/src/ or packages/cli/src/ (the CLI)
// that is not a story, test, snapshot, Figma spec or docs page (those never reach dist/ or the
// registry); packages/cli/package.json, since the CLI reads its shadcn pin from it at runtime;
// or the consumer skills in packages/skills, Markdown included: that is their content.
// Anything else (CI, docs/, scripts, tooling, contributor skills in .agents/) is internal and
// needs nothing. packages/skills/templates/ ships through AGENTS.wideset.md.
//
// The branch's changesets must also name each package with shipping changes
// (packages/design-system → @wideset/react, packages/cli → wideset, packages/skills →
// @wideset/skills), so its changelog gets the line. Skills files that `pnpm build:skills`
// regenerates from the library (references/specs, good-practices, registry-imports,
// AGENTS.wideset.md) are covered by the component's changeset: they pass when a changeset names
// @wideset/react or @wideset/skills, and otherwise ask for @wideset/skills (RELEASING.md). Skills
// files not regenerated from the library always ask for @wideset/skills. Empty changesets pass
// only when no changeset on the branch names a package.
//
// A shipping change with no release on purpose (refactor with identical output, a test helper
// under src/) still needs a changeset, an empty one: `pnpm changeset --empty`, with the reason in
// its body. It releases nothing and keeps the decision in the PR.
import { execFileSync } from 'node:child_process';

const [base, head = 'HEAD'] = process.argv.slice(2);
if (!base) {
  console.error('usage: check-changeset.mjs <base> [head]');
  process.exit(2);
}

const PACKAGES = {
  'design-system': '@wideset/react',
  cli: 'wideset',
  skills: '@wideset/skills',
};
const SHIPPING = /^packages\/(design-system|cli)\/src\//;
// The CLI's package.json ships in its tarball and pins the shadcn version `wideset add` runs.
const SHIPPING_FILES = /^packages\/cli\/package\.json$/;
const SHIPPING_SKILLS =
  /^packages\/skills\/(skills\/|agents\/|cursor\/|templates\/|AGENTS\.wideset\.md$|\.claude-plugin\/)/;
// Written by `pnpm build:skills` from packages/design-system: ships, but under the component's
// changeset.
const GENERATED_SKILLS =
  /^packages\/skills\/(skills\/wideset-build\/references\/(specs\/|good-practices(\/|\.md$)|registry-imports\.md$)|AGENTS\.wideset\.md$)/;
const NOT_SHIPPING = [
  /\.stories\.tsx?$/,
  /\.test\.tsx?$/,
  /\.snap$/,
  /\/__tests__\//,
  /\/__snapshots__\//,
  /\.figma-spec\.json$/,
  // Examples (docs + Storybook) and Storybook's own helpers: never reachable from an entry.
  /\/examples\//,
  /^packages\/design-system\/src\/stories\//,
  /\.mdx?$/,
];

const diff = (filter) =>
  execFileSync(
    'git',
    // --no-renames: a move out of src/ must count as a removal of a shipping file, not only as
    // the new (possibly non-shipping) path.
    ['diff', '--name-only', '--no-renames', `--diff-filter=${filter}`, `${base}...${head}`],
    {
      encoding: 'utf8',
    },
  )
    .split('\n')
    .filter(Boolean);

const shipping = diff('ACMD').filter(
  (f) =>
    SHIPPING_FILES.test(f) ||
    SHIPPING_SKILLS.test(f) ||
    (SHIPPING.test(f) && !NOT_SHIPPING.some((re) => re.test(f))),
);
const changesets = diff('A').filter(
  (f) => /^\.changeset\/[^/]+\.md$/.test(f) && !f.endsWith('README.md'),
);

if (shipping.length === 0) process.exit(0);

const fail = (lines) => {
  console.error(lines.join('\n'));
  process.exit(1);
};

if (changesets.length === 0) {
  const shown = shipping.slice(0, 10).map((f) => `  ${f}`);
  if (shipping.length > 10) shown.push(`  … and ${shipping.length - 10} more`);
  fail([
    '✖ No changeset. These files ship to consumers:',
    ...shown,
    '',
    '  Consumer-facing change:  pnpm changeset            (one line for the changelog)',
    '  Nothing to release:      pnpm changeset --empty    (write why in the file body)',
    '',
    '  Commit the file in .changeset/ and push again. See RELEASING.md.',
  ]);
}

// Package names from each changeset's front matter, block ('@wideset/react': patch) or flow
// ({"@wideset/react": "patch"}) style; comments dropped.
const named = new Set();
for (const file of changesets) {
  const text = execFileSync('git', ['show', `${head}:${file}`], { encoding: 'utf8' });
  const front = text.match(/^---\r?\n([\s\S]*?)\r?\n?---/);
  const yaml = (front?.[1] ?? '').replace(/#.*$/gm, '');
  const names = [...yaml.matchAll(/(?:^|[{,\s])['"]?([^'"{}:,\s]+)['"]?\s*:/gm)].map((m) => m[1]);
  names.forEach((name) => named.add(name));
}
if (named.size === 0) process.exit(0);

const missing = new Map();
for (const f of shipping) {
  if (GENERATED_SKILLS.test(f) && (named.has('@wideset/react') || named.has('@wideset/skills')))
    continue;
  const pkg = PACKAGES[f.split('/')[1]];
  if (pkg && !named.has(pkg)) missing.set(pkg, [...(missing.get(pkg) ?? []), f]);
}
if (missing.size === 0) process.exit(0);

fail([
  "✖ The branch's changesets do not name every package it changes:",
  ...[...missing].flatMap(([pkg, files]) => [
    `  ${pkg}  (${files.length} file${files.length === 1 ? '' : 's'}, e.g. ${files[0]})`,
  ]),
  '',
  `  Add a line such as  '${[...missing.keys()][0]}': patch  to a changeset in .changeset/.`,
  '  An empty changeset does not cover it: one passes only when no changeset on the branch names',
  '  a package. See RELEASING.md.',
]);
