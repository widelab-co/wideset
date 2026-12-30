import { createRequire } from 'node:module';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { ESLint, RuleTester } = require('eslint');
const plugin = require('eslint-plugin-wideset');

const tester = new RuleTester({
  parser: require.resolve('@typescript-eslint/parser'),
  parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } },
});

const errors = (...messageIds: string[]) => messageIds.map((messageId) => ({ messageId }));

tester.run('wideset/stable-format', plugin.rules['stable-format'], {
  valid: [
    'new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });',
    'new Intl.DateTimeFormat(LOCALE, { timeStyle: "short", timeZone });',
    'new Intl.DateTimeFormat(LOCALE, options);',
    'new Intl.DateTimeFormat(LOCALE, { ...options, month: "short" });',
    'new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });',
    'new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });',
    'new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", minimumFractionDigits: 0 });',
    'new Intl.DateTimeFormat("en-GB", { hour: "2-digit", timeZone: "UTC" });',
    'new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });',
    'new Intl.PluralRules("en-US");',
    'count.toLocaleString("en-US");',
    'formatRange(from, to);',
  ],
  invalid: [
    { code: 'new Intl.DateTimeFormat("en-US");', errors: errors('timeZone') },
    {
      code: 'new Intl.DateTimeFormat("en-US", { month: "short" });',
      errors: errors('timeZone'),
    },
    { code: 'Intl.DateTimeFormat("en-US", { month: "short" });', errors: errors('timeZone') },
    {
      code: 'new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });',
      errors: errors('dateAndTime'),
    },
    {
      code: 'new Intl.DateTimeFormat("en-US", { hour: "numeric", timeZone: "UTC", timeZoneName: "short" });',
      errors: errors('timeZoneName'),
    },
    {
      code: 'new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });',
      errors: errors('britishMonth'),
    },
    {
      code: 'const LOCALE = "en-GB";\nnew Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeZone: "UTC" });',
      errors: errors('britishMonth'),
    },
    { code: 'day.formatRange(from, to);', errors: errors('range') },
    { code: 'day.formatRangeToParts(from, to);', errors: errors('range') },
    {
      code: 'new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact" });',
      errors: errors('compactCurrency'),
    },
    { code: 'new Intl.NumberFormat();', errors: errors('locale') },
    { code: 'new Intl.NumberFormat(undefined, { style: "percent" });', errors: errors('locale') },
    { code: 'new Intl.ListFormat([]);', errors: errors('locale') },
    { code: 'count.toLocaleString();', errors: errors('locale') },
    { code: 'date.toLocaleDateString("en-US");', errors: errors('timeZone') },
    { code: 'date.toLocaleTimeString();', errors: errors('locale', 'timeZone') },
  ],
});

describe('the ESLint config turns wideset/stable-format on', () => {
  const ROOT = resolve(__dirname, '../../../..');
  const eslint = new ESLint({ cwd: ROOT });

  it.each(['blocks/home/format.ts', 'components/table/examples/table/default.tsx'])(
    'in %s',
    async (file) => {
      const [result] = await eslint.lintText('export const text = (1).toLocaleString();\n', {
        filePath: resolve(ROOT, 'packages/design-system/src', file),
      });
      expect(result.messages.map(({ ruleId }: { ruleId: string }) => ruleId)).toContain(
        'wideset/stable-format',
      );
    },
  );
});
