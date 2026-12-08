// Cases for scripts/check-exception-lists.mjs. CI runs it in the `build` job:
// node --test 'scripts/*.test.mjs'
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, describe, it } from 'node:test';

const script = join(import.meta.dirname, 'check-exception-lists.mjs');
const root = mkdtempSync(join(tmpdir(), 'exception-lists-'));
after(() => rmSync(root, { recursive: true, force: true }));

const KNOWN = 'packages/design-system/src/__tests__/server-components/known-failures.ts';

const knownFailures = (entries) =>
  `export const knownFailures: Record<string, string[]> = {\n${Object.entries(entries)
    .map(([name, paths]) => `  ${name}: [${paths.map((path) => `'${path}'`).join(', ')}],`)
    .join('\n')}\n};\n`;

const eslintrc = (files, severity = '"off"') =>
  `{\n  // comment\n  "overrides": [\n    {\n      "files": ${JSON.stringify(files)},\n      "rules": { "wideset/no-child-identity": ${severity} }\n    }\n  ]\n}\n`;

let n = 0;
/** Commits `before`, then `after`, and runs the script between them. */
function run(before, afterChange) {
  const cwd = join(root, String(n++));
  mkdirSync(cwd, { recursive: true });
  const git = (...args) => execFileSync('git', args, { cwd, stdio: 'ignore' });
  git('init', '-q');
  const commit = (state) => {
    mkdirSync(join(cwd, dirname(KNOWN)), { recursive: true });
    writeFileSync(join(cwd, KNOWN), state.knownText ?? knownFailures(state.known));
    writeFileSync(join(cwd, '.eslintrc.json'), state.eslintrcText ?? eslintrc(state.exempt));
    for (const [path, text] of Object.entries(state.files ?? {})) {
      mkdirSync(join(cwd, dirname(path)), { recursive: true });
      writeFileSync(join(cwd, path), text);
    }
    git('add', '-A');
    git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'x', '--allow-empty');
  };
  commit(before);
  commit(afterChange);
  const { status, stderr } = spawnSync('node', [script, 'HEAD~1', 'HEAD'], {
    cwd,
    encoding: 'utf8',
  });
  return { status, output: stderr };
}

const base = {
  known: { Select: ['select.tsx'], Toast: ['a.tsx', 'b.tsx'] },
  exempt: ['Select.tsx', 'Toast.tsx'],
};

describe('check-exception-lists', () => {
  it('passes when nothing changes', () => {
    assert.equal(run(base, base).status, 0);
  });

  it('passes when a known failure or an exempt file moves', () => {
    const moved = {
      known: { Select: ['select.tsx'], Toast: ['a.tsx', 'renamed.tsx'] },
      exempt: ['Select.tsx', 'ToastRoot.tsx'],
    };
    assert.equal(run(base, moved).status, 0);
  });

  it('passes when the lists shrink', () => {
    assert.equal(
      run(base, { known: { Select: ['select.tsx'] }, exempt: ['Select.tsx'] }).status,
      0,
    );
  });

  it('fails when a component is added to known-failures.ts', () => {
    const { status, output } = run(base, {
      ...base,
      known: { ...base.known, Tabs: ['tabs.tsx'] },
    });
    assert.equal(status, 1);
    assert.match(output, /added Tabs/);
  });

  it('fails when a known component gains an example', () => {
    const { status, output } = run(base, {
      ...base,
      known: { ...base.known, Select: ['select.tsx', 'more.tsx'] },
    });
    assert.equal(status, 1);
    assert.match(output, /Select 1 → 2/);
  });

  it('fails when a file is exempted from the rule', () => {
    const { status, output } = run(base, { ...base, exempt: [...base.exempt, 'Tabs.tsx'] });
    assert.equal(status, 1);
    assert.match(output, /3 files exempt .* \(was 2\)/);
  });

  it('fails when an example is added in double quotes', () => {
    const { status } = run(base, {
      ...base,
      knownText: knownFailures(base.known).replace("'select.tsx'", `'select.tsx', "more.tsx"`),
    });
    assert.equal(status, 1);
  });

  it('counts an override that sets the rule to 0, ["off"] or "warn"', () => {
    for (const severity of ['0', '["off"]', '"warn"']) {
      const added = eslintrc(['Tabs.tsx'], severity).replace(
        '"overrides": [',
        `"overrides": [\n    { "files": ${JSON.stringify(base.exempt)}, "rules": { "wideset/no-child-identity": "off" } },`,
      );
      assert.equal(run(base, { ...base, eslintrcText: added }).status, 1, severity);
    }
  });

  it('fails when an exempt entry is a glob', () => {
    const { status, output } = run(base, { ...base, exempt: ['Select.tsx', 'toast/*.tsx'] });
    assert.equal(status, 1);
    assert.match(output, /is a glob/);
  });

  it('fails on an unterminated comment in .eslintrc.json', () => {
    assert.notEqual(run(base, { ...base, eslintrcText: `${eslintrc(base.exempt)}/*` }).status, 0);
  });

  it('fails on an inline disable of the rule or of every rule', () => {
    const component = 'packages/design-system/src/components/tabs/Tabs.tsx';
    for (const comment of [
      '// eslint-disable-next-line wideset/no-child-identity',
      '/* eslint-disable wideset/no-child-identity -- legacy */',
      '// eslint-disable-line',
      '/*\n  eslint-disable no-console, wideset/no-child-identity\n*/',
    ]) {
      const { status, output } = run(base, { ...base, files: { [component]: `${comment}\n` } });
      assert.equal(status, 1, comment);
      assert.match(output, /inline eslint-disable/);
    }
  });

  it('allows inline disables of other rules, and in tests', () => {
    const files = {
      'packages/design-system/src/components/tabs/Tabs.tsx':
        '// eslint-disable-next-line no-console\n',
      'packages/design-system/src/components/tabs/Tabs.test.tsx':
        "const s = '// eslint-disable-next-line wideset/no-child-identity';\n",
    };
    assert.equal(run(base, { ...base, files }).status, 0);
  });

  it('stops on a ref that is not a commit', () => {
    const cwd = join(root, 'refs');
    mkdirSync(cwd);
    execFileSync('git', ['init', '-q'], { cwd });
    const { status } = spawnSync('node', [script, 'origin/nope', 'HEAD'], {
      cwd,
      encoding: 'utf8',
    });
    assert.equal(status, 2);
  });
});
