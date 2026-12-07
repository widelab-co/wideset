#!/usr/bin/env node
// Fails when a branch adds to what is known to break in Server Components: a component or an
// example in known-failures.ts, or a file exempt from wideset/no-child-identity in .eslintrc.json.
// Both may only shrink. Counts, not paths, are compared, so moving a file passes.
//
//   node scripts/check-exception-lists.mjs <base> [head]     e.g. origin/develop HEAD
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { childIdentityExceptions } = require('../tools/eslint-plugin-wideset/config.js');

const [base, head = 'HEAD'] = process.argv.slice(2);
if (!base) {
  console.error('usage: check-exception-lists.mjs <base> [head]');
  process.exit(2);
}

const KNOWN_FAILURES = 'packages/design-system/src/__tests__/server-components/known-failures.ts';
const ESLINTRC = '.eslintrc.json';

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

const show = (ref, path) =>
  git('ls-tree', '--name-only', ref, '--', path).trim() ? git('show', `${ref}:${path}`) : null;

const examplesPerComponent = (source) => {
  const body = source.slice(source.indexOf('{', source.indexOf('knownFailures')));
  const counts = {};
  for (const [, name, paths] of body.matchAll(/^\s*([A-Za-z]\w*)\s*:\s*\[([^\]]*)\]/gm)) {
    counts[name] = [...paths.matchAll(/'[^']+'/g)].length;
  }
  const entries = [...body.matchAll(/'[^']+'/g)].length;
  const parsed = Object.values(counts).reduce((sum, count) => sum + count, 0);
  return { counts, unparsed: entries - parsed };
};

const problems = [];

const failuresBefore = show(base, KNOWN_FAILURES);
const failuresAfter = show(head, KNOWN_FAILURES);
if (failuresBefore !== null && failuresAfter !== null) {
  const was = examplesPerComponent(failuresBefore).counts;
  const { counts, unparsed } = examplesPerComponent(failuresAfter);
  if (unparsed) problems.push(`known-failures.ts: ${unparsed} entries outside \`Name: ['…']\``);
  for (const [name, count] of Object.entries(counts)) {
    if (!(name in was)) problems.push(`known-failures.ts: added ${name}`);
    else if (count > was[name]) problems.push(`known-failures.ts: ${name} ${was[name]} → ${count}`);
  }
}

const exemptBefore = show(base, ESLINTRC);
const exemptAfter = show(head, ESLINTRC);
if (exemptBefore?.includes('wideset/no-child-identity') && exemptAfter !== null) {
  const was = childIdentityExceptions(exemptBefore).length;
  const now = childIdentityExceptions(exemptAfter).length;
  if (now > was) {
    problems.push(
      `.eslintrc.json: ${now} files exempt from wideset/no-child-identity (was ${was})`,
    );
  }
}

if (problems.length) {
  console.error('✖ What breaks in Server Components may only shrink:');
  for (const problem of problems) console.error(`  ${problem}`);
  console.error('  Fix the component instead (AGENTS.md, Conventions, "Parts, not types").');
  process.exit(1);
}
