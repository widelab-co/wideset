// Cases for scripts/check-changeset.mjs. Each case is a throwaway Git repo: a base commit, then a
// branch commit adding `files`. CI runs it in the `build` job: node --test 'scripts/*.test.mjs'
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, describe, it } from 'node:test';

const script = join(import.meta.dirname, 'check-changeset.mjs');
const root = mkdtempSync(join(tmpdir(), 'check-changeset-'));
after(() => rmSync(root, { recursive: true, force: true }));

let n = 0;
/** Runs the check on a branch that adds `files` (path → contents) on top of a base commit. */
function run(files) {
  const cwd = join(root, String(n++));
  mkdirSync(join(cwd, '.changeset'), { recursive: true });
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' });
  git('init', '-q', '-b', 'develop');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'test');
  writeFileSync(join(cwd, '.changeset', 'README.md'), '# Changesets\n');
  git('add', '.');
  git('commit', '-q', '-m', 'base');
  for (const [path, contents] of Object.entries(files)) {
    mkdirSync(dirname(join(cwd, path)), { recursive: true });
    writeFileSync(join(cwd, path), contents);
  }
  git('add', '.');
  git('commit', '-q', '-m', 'branch');
  const { status, stdout, stderr } = spawnSync('node', [script, 'HEAD~1', 'HEAD'], {
    cwd,
    encoding: 'utf8',
  });
  return { status, output: stdout + stderr };
}

const changeset = (...packages) =>
  `---\n${packages.map((p) => `'${p}': patch`).join('\n')}\n---\n\nA change\n`;
const EMPTY = '---\n---\n\nInternal refactor\n';

const COMPONENT = 'packages/design-system/src/components/button/Button.tsx';
const GENERATED = 'packages/skills/skills/wideset-build/references/good-practices/button.md';
const NOT_REGENERATED = 'packages/skills/skills/wideset-build/SKILL.md';

describe('check-changeset', () => {
  it('passes when nothing ships', () => {
    assert.equal(run({ 'docs/notes.md': 'x' }).status, 0);
  });

  it('fails a shipping change with no changeset', () => {
    const { status, output } = run({ [COMPONENT]: 'x' });
    assert.equal(status, 1);
    assert.match(output, /No changeset/);
  });

  it('passes a component changeset that names its package', () => {
    assert.equal(
      run({ [COMPONENT]: 'x', '.changeset/a.md': changeset('@wideset/react') }).status,
      0,
    );
  });

  it('accepts double-quoted package names', () => {
    const files = {
      [COMPONENT]: 'x',
      '.changeset/a.md': '---\n"@wideset/react": minor\n---\n\nx\n',
    };
    assert.equal(run(files).status, 0);
  });

  it('lets regenerated skills ride on the component changeset', () => {
    const files = {
      [COMPONENT]: 'x',
      [GENERATED]: 'x',
      'packages/skills/AGENTS.wideset.md': 'x',
      '.changeset/a.md': changeset('@wideset/react'),
    };
    assert.equal(run(files).status, 0);
  });

  it('asks for @wideset/skills when only regenerated skills change and no changeset covers them', () => {
    const { status, output } = run({ [GENERATED]: 'x', '.changeset/a.md': changeset('wideset') });
    assert.equal(status, 1);
    assert.match(output, /@wideset\/skills/);
  });

  it('lets regenerated skills ride on a @wideset/skills changeset', () => {
    assert.equal(
      run({ [GENERATED]: 'x', '.changeset/a.md': changeset('@wideset/skills') }).status,
      0,
    );
  });

  it('asks for @wideset/skills when a skills file not regenerated from the library changes', () => {
    const { status, output } = run({
      [COMPONENT]: 'x',
      [NOT_REGENERATED]: 'x',
      '.changeset/a.md': changeset('@wideset/react'),
    });
    assert.equal(status, 1);
    assert.match(output, /@wideset\/skills/);
  });

  it('counts the AGENTS.wideset.md template as not regenerated', () => {
    const files = { 'packages/skills/templates/AGENTS.wideset.md': 'x', '.changeset/a.md': EMPTY };
    assert.equal(run(files).status, 0);
    const named = { ...files, '.changeset/a.md': changeset('@wideset/react') };
    assert.equal(run(named).status, 1);
  });

  it('passes a skills file not regenerated from the library when its changeset names @wideset/skills', () => {
    const files = {
      [NOT_REGENERATED]: 'x',
      '.changeset/a.md': changeset('@wideset/skills'),
    };
    assert.equal(run(files).status, 0);
  });

  it('asks for wideset when the CLI changes', () => {
    const files = {
      'packages/cli/src/index.mjs': 'x',
      '.changeset/a.md': changeset('@wideset/react'),
    };
    assert.equal(run(files).status, 1);
  });

  it('reads flow-style front matter', () => {
    const files = {
      [COMPONENT]: 'x',
      [NOT_REGENERATED]: 'x',
      '.changeset/a.md': '---\n{ "@wideset/react": "patch" }\n---\n\nx\n',
    };
    const { status, output } = run(files);
    assert.equal(status, 1);
    assert.match(output, /@wideset\/skills/);
    assert.doesNotMatch(output, /pnpm changeset --empty/);
  });

  it('ignores comments in the front matter', () => {
    const files = { [COMPONENT]: 'x', '.changeset/a.md': '---\n# note: nothing\n---\n\nx\n' };
    assert.equal(run(files).status, 0);
  });

  it('passes an empty changeset when no changeset names a package', () => {
    assert.equal(
      run({ [COMPONENT]: 'x', [NOT_REGENERATED]: 'x', '.changeset/a.md': EMPTY }).status,
      0,
    );
  });

  it('does not let an empty changeset cover a package another one leaves out', () => {
    const files = {
      [COMPONENT]: 'x',
      [NOT_REGENERATED]: 'x',
      '.changeset/a.md': changeset('@wideset/react'),
      '.changeset/b.md': EMPTY,
    };
    assert.equal(run(files).status, 1);
  });
});
