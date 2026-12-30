import fs from 'fs';
import { createRequire } from 'module';
import path from 'path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

import { compileCss } from '../__tests__/compile-css';
import { componentClassUsage } from '../__tests__/component-classes';
import { componentSources, NON_COMPONENT_SOURCES, UNUSED_CLASSES } from './component-sources';

const root = path.resolve(__dirname, '../..');

const WIDESET = /(?:^|[^a-z])(?:ws|wds|typography)-/;

const unescape = (selector: string) =>
  selector
    .replace(/\\([0-9a-f]{1,6}) ?/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/\\(.)/g, '$1');

const utilityClasses = (css: string) => {
  const names = new Set<string>();
  postcss.parse(css).walkAtRules('layer', (layer) => {
    if (layer.params !== 'utilities') return;
    layer.each((rule) => {
      const name = rule.type === 'rule' && rule.selector.match(/^\.((?:\\.|[\w-])+)/)?.[1];
      if (name) names.add(unescape(name));
    });
  });
  return [...names];
};

const placesTailwindReads = (names: string[]) => {
  const places = new Map<string, string[]>(names.map((name) => [name, []]));
  if (names.length === 0) return places;

  const tailwindPostcss = createRequire(import.meta.url).resolve('@tailwindcss/postcss');
  const { Scanner } = createRequire(tailwindPostcss)('@tailwindcss/oxide');
  const scanner = new Scanner({
    sources: [
      { base: __dirname, pattern: '../**/*.{ts,tsx}', negated: false },
      ...NON_COMPONENT_SOURCES.map((pattern) => ({ base: __dirname, pattern, negated: true })),
    ],
  });
  for (const file of scanner.files as string[]) {
    const content = fs.readFileSync(file, 'utf-8');
    const candidates = scanner.getCandidatesWithPositions({
      content,
      extension: path.extname(file).slice(1),
    });
    for (const { candidate, position } of candidates) {
      if (!places.has(candidate)) continue;
      const line = content.slice(0, position).split('\n').length;
      places.get(candidate)?.push(`${path.relative(root, file)}:${line}`);
    }
  }
  return places;
};

describe('styles.css', () => {
  it('ships an unprefixed class only when a component applies it', () => {
    const usage = componentClassUsage(root);
    const shipped = utilityClasses(compileCss('index.css', '', componentSources));
    const unused = shipped.filter((name) => !WIDESET.test(name) && !usage.has(name));

    expect(shipped).toContain('flex');
    expect(
      [...placesTailwindReads(unused)].map(([name, places]) => `${name}: ${places}`),
      'No component applies these. Reword the text or add them to UNUSED_CLASSES; if one does, fix appliedClasses instead',
    ).toEqual([]);
  }, 60_000);

  it('keeps every class a component applies', () => {
    const usage = componentClassUsage(root);
    const applied = UNUSED_CLASSES.filter((name) => usage.has(name));

    expect(
      applied.map((name) => `${name}: ${usage.get(name)}`),
      'Remove each class a component applies from UNUSED_CLASSES; if the string is not a class, fix appliedClasses instead',
    ).toEqual([]);
  });
});
