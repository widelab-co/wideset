#!/usr/bin/env node
// Fails when a branch adds an entry to, or raises a count in, the Server Component exception
// lists. They record what is still broken and may only shrink.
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
  'child-identity-exceptions.ts': (source) =>
    Object.fromEntries(
      ['allowed', 'toFix'].flatMap((name) =>
        [...section(source, name).matchAll(/'([^']+)':\s*(?:\{\s*count:\s*)?([^,}]*)/g)].map(
          ([, path, count]) => [
            `${name} ${path}`,
            /^\d+$/.test(count.trim()) ? Number(count) : NaN,
          ],
        ),
      ),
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

if (problems.length) {
  console.error('✖ The Server Component exception lists only shrink:');
  for (const problem of problems) console.error(`  ${problem}`);
  console.error('  Fix the component instead (AGENTS.md, Conventions, "Parts, not types").');
  process.exit(1);
}
