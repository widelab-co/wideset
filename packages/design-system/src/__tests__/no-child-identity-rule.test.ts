import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { relative, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { ESLint, RuleTester } = require('eslint');
const rule = require('eslint-plugin-wideset').rules['no-child-identity'];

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
    valid("if (typeof child.type === 'string') {}"),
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
    invalid('const kind = typeof child.type;'),
  ],
});

const SRC = resolve(__dirname, '..');
const NOT_SHIPPED =
  /^(__tests__|app|stories)\/|^test-setup\.ts$|\.d\.ts$|\/examples\/|\.(test|stories)\.tsx?$/;
const SHIPPING = (readdirSync(SRC, { recursive: true }) as string[])
  .filter((path) => /\.tsx?$/.test(path) && !NOT_SHIPPED.test(path))
  .sort();
const debt: string[] = [...require('./server-components/child-identity-debt.json')].sort();

const severity = (value: unknown) => ([] as unknown[]).concat(value)[0];

describe('wideset/no-child-identity debt', () => {
  it('lists exactly the shipping files that break the rule, however it is configured', async () => {
    const eslint = new ESLint({
      cwd: ROOT,
      useEslintrc: false,
      allowInlineConfig: false,
      ignore: false,
      baseConfig: {
        parser: '@typescript-eslint/parser',
        parserOptions: { ecmaVersion: 2022, sourceType: 'module', project: true },
        plugins: ['wideset'],
        rules: { 'wideset/no-child-identity': 'error' },
      },
    });
    const results = await eslint.lintFiles(SHIPPING.map((path) => resolve(SRC, path)));
    const breaking = results
      .filter(({ messages }: { messages: unknown[] }) => messages.length > 0)
      .map(({ filePath }: { filePath: string }) => relative(SRC, filePath))
      .sort();
    expect(
      breaking,
      'Fix the new file, or take a fixed one off server-components/child-identity-debt.json',
    ).toEqual(debt);
  }, 120_000);

  it('turns the rule off in .eslintrc.json for exactly those files', async () => {
    const eslint = new ESLint({ cwd: ROOT });
    const off: string[] = [];
    for (const path of SHIPPING) {
      const config = await eslint.calculateConfigForFile(resolve(SRC, path));
      const value = severity(config.rules?.['wideset/no-child-identity']);
      if (value !== 'error' && value !== 2) off.push(path);
    }
    expect(off).toEqual(debt);
  }, 60_000);
});
