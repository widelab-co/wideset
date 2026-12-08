import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { ESLint, RuleTester } = require('eslint');
const rule = require('eslint-plugin-wideset').rules['no-child-identity'];
const { childIdentityExceptions } = require('eslint-plugin-wideset/config');

const ROOT = resolve(__dirname, '../../../..');
const FIXTURE = resolve(__dirname, 'no-child-identity');

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  parser: require.resolve('@typescript-eslint/parser'),
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
    project: './tsconfig.json',
    tsconfigRootDir: FIXTURE,
  },
});

const filename = resolve(FIXTURE, 'probe.tsx');
const prelude = `import { Fragment, type ReactElement } from 'react';
declare const child: ReactElement;
declare const children: ReactElement[];
declare const event: { type: string };
declare const Part: () => null;
`;
const valid = (code: string) => ({ code: prelude + code, filename });
const invalid = (code: string) => ({
  code: prelude + code,
  filename,
  errors: [{ messageId: 'identity' }],
});

tester.run('wideset/no-child-identity', rule, {
  valid: [
    valid("if (event.type === 'click') {}"),
    valid('const kind = event.type;'),
    valid("const { type } = event; if (type === 'a') {}"),
    valid("if (child.type === 'div') {}"),
    valid('if (child.type !== `x`) {}'),
    valid('if (child.type === Fragment) {}'),
    valid("switch (child.type) { case 'div': break; }"),
    valid("Part.displayName = 'Part';"),
  ],
  invalid: [
    invalid('if (child.type === Part) {}'),
    invalid('if (Part !== child.type) {}'),
    invalid("if (child['type'] === Part) {}"),
    invalid('if (child?.type === Part) {}'),
    invalid('switch (child.type) { case Part: break; }'),
    invalid('switch (child?.type) { case Part: break; }'),
    invalid('const { type } = child; if (type === Part) {}'),
    invalid("const { 'type': kind } = child; if (kind === Part) {}"),
    invalid('children.filter(({ type }) => type === Part);'),
    invalid('[Part].includes(child.type);'),
    invalid('new Set([Part]).has(child.type);'),
    invalid('const marked = (child.type as { isPart?: boolean }).isPart;'),
    invalid('Object.is(child.type, Part);'),
    invalid('new Map().get(child.type);'),
    invalid("const name = (Part as unknown as Record<string, string>)['displayName'];"),
    invalid('const name = Part.displayName;'),
  ],
});

describe('wideset/no-child-identity exceptions', () => {
  it('lists only files that still break the rule', async () => {
    const files = childIdentityExceptions(readFileSync(resolve(ROOT, '.eslintrc.json'), 'utf8'));
    const eslint = new ESLint({
      cwd: ROOT,
      overrideConfig: { rules: { 'wideset/no-child-identity': 'error' } },
      useEslintrc: false,
      baseConfig: {
        parser: '@typescript-eslint/parser',
        parserOptions: { ecmaVersion: 2022, sourceType: 'module', project: true },
        plugins: ['wideset'],
      },
    });
    const results = await eslint.lintFiles(files);
    const clean = results
      .filter(({ messages }: { messages: unknown[] }) => messages.length === 0)
      .map(({ filePath }: { filePath: string }) => filePath.replace(`${ROOT}/`, ''));
    expect(
      clean,
      'Remove these from the wideset/no-child-identity override in .eslintrc.json',
    ).toEqual([]);
  }, 60_000);
});
