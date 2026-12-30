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
    'new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact" });',
    'new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 });',
    'new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "standard", maximumFractionDigits: 0 });',
    'new Intl.DateTimeFormat("en-GB", { hour: "2-digit", timeZone: "UTC" });',
    'new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });',
    'const DAY = { month: "short", timeZone: "UTC" } as const;\nnew Intl.DateTimeFormat("en-US", DAY);',
    'const LOCALE = "en-GB";\nconst day = (LOCALE: string) => new Intl.DateTimeFormat(LOCALE, { month: "short", timeZone: "UTC" });',
    'const DAY = { ...DAY };\nnew Intl.DateTimeFormat("en-US", DAY);',
    'new Intl.DateTimeFormat("en-US", { [key]: value });',
    'new Intl.DateTimeFormat(...args);',
    'for (const locale of locales) new Intl.NumberFormat(locale);',
    'for (const options of all) new Intl.DateTimeFormat("en-US", options);',
    'new Intl.PluralRules("en-US");',
    'Intl.getCanonicalLocales();',
    'count.toLocaleString("en-US");',
    'new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeZone: "UTC" });',
    'formatRange(from, to);',
    'import * as format from "./format";\nformat.formatRange(from, to);',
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
      errors: errors('shortMonth'),
    },
    {
      code: 'new Intl.DateTimeFormat("en-AU", { month: "short", timeZone: "UTC" });',
      errors: errors('shortMonth'),
    },
    {
      code: 'const LOCALE = "en-GB" as const;\nnew Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeZone: "UTC" });',
      errors: errors('shortMonth'),
    },
    {
      code: 'new Intl.DateTimeFormat("en-US", { month: "short" } as const);',
      errors: errors('timeZone'),
    },
    {
      code: 'const DAY = { month: "short" } satisfies Intl.DateTimeFormatOptions;\nnew Intl.DateTimeFormat("en-US", DAY);',
      errors: errors('timeZone'),
    },
    {
      code: 'const DAY = { dateStyle: "medium", timeZone: "UTC" };\nnew Intl.DateTimeFormat("en-US", { ...DAY, timeStyle: "short" });',
      errors: errors('dateAndTime'),
    },
    {
      code: 'new Intl.DateTimeFormat("en-US", { month: "short", timeZone: undefined });',
      errors: errors('timeZone'),
    },
    { code: 'day.formatRange(from, to);', errors: errors('range') },
    {
      code: 'import { day } from "./format";\nday.formatRange(from, to);',
      errors: errors('range'),
    },
    { code: 'day.formatRangeToParts(from, to);', errors: errors('range') },
    {
      code: 'new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 });',
      errors: errors('compactCurrency'),
    },
    { code: 'new Intl.NumberFormat();', errors: errors('locale') },
    { code: 'new Intl.NumberFormat(undefined, { style: "percent" });', errors: errors('locale') },
    { code: 'new Intl.ListFormat([]);', errors: errors('locale') },
    { code: 'count.toLocaleString();', errors: errors('locale') },
    { code: 'new Date(iso).toLocaleString("en-US");', errors: errors('timeZone') },
    {
      code: 'date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });',
      errors: errors('timeZone', 'dateAndTime'),
    },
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
