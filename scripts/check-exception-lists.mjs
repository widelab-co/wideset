#!/usr/bin/env node
// Fails when a branch adds to what is known to break in Server Components: an entry in
// known-failures.ts, or an `eslint-disable` of wideset/no-child-identity. Both may only shrink.
//
//   node scripts/check-exception-lists.mjs <base> [head]     e.g. origin/develop HEAD
import { execFileSync } from 'node:child_process';

const [base, head = 'HEAD'] = process.argv.slice(2);
if (!base) {
  console.error('usage: check-exception-lists.mjs <base> [head]');
  process.exit(2);
}

const DIR = 'packages/design-system/src/__tests__/server-components';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

for (const ref of [base, head]) {
  try {
    execFileSync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], {
      stdio: 'ignore',
    });
  } catch {
    console.error(`✖ ${ref} is not a commit`);
    process.exit(2);
  }
}

const show = (ref, file) => {
  const path = `${DIR}/${file}`;
  if (!git('ls-tree', '--name-only', ref, '--', path).trim()) return null;
  return git('show', `${ref}:${path}`);
};

const section = (source, name) => {
  const start = source.indexOf(`export const ${name}`);
  if (start < 0) return '';
  const open = source.indexOf('{', source.indexOf('=', start));
  let depth = 0;
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    if (source[i] === '}') depth -= 1;
    if (depth === 0) return source.slice(open, i + 1);
  }
  return '';
};

const LISTS = {
  'known-failures.ts': (source) =>
    Object.fromEntries(
      [...section(source, 'knownFailures').matchAll(/'([^']+)'/g)].map(([, path]) => [
        `knownFailures ${path}`,
        1,
      ]),
    ),
};

const problems = [];
for (const [file, read] of Object.entries(LISTS)) {
  const before = show(base, file);
  const after = show(head, file);
  if (before === null || after === null) continue;
  const was = read(before);
  for (const [entry, count] of Object.entries(read(after))) {
    if (Number.isNaN(count)) problems.push(`${file}: ${entry} needs a plain number as its count`);
    else if (!(entry in was)) problems.push(`${file}: added ${entry}`);
    else if (count > was[entry]) problems.push(`${file}: ${entry} raised ${was[entry]} → ${count}`);
  }
}

const RULE = 'wideset/no-child-identity';
const RULE_FILE = 'tools/eslint-plugin-wideset/rules/no-child-identity.js';
const SRC = 'packages/design-system/src';

const disables = (ref) => {
  let output = '';
  try {
    output = git('grep', '-c', `eslint-disable.*${RULE}`, ref, '--', SRC);
  } catch (error) {
    if (error.status !== 1) throw error;
  }
  return Object.fromEntries(
    output
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [, path, count] = /^[^:]+:(.+):(\d+)$/.exec(line);
        return [path, Number(count)];
      }),
  );
};

if (git('ls-tree', '--name-only', base, '--', RULE_FILE).trim()) {
  const was = disables(base);
  for (const [path, count] of Object.entries(disables(head))) {
    if (count > (was[path] ?? 0)) {
      problems.push(`${path}: ${RULE} disabled ${count} times (was ${was[path] ?? 0})`);
    }
  }
}

if (problems.length) {
  console.error('✖ The Server Component exception lists only shrink:');
  for (const problem of problems) console.error(`  ${problem}`);
  console.error('  Fix the component instead (AGENTS.md, Conventions, "Parts, not types").');
  process.exit(1);
}
