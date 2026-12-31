import { describe, expect, it, vi } from 'vitest';

import { entries, entryById } from './catalog';
import { componentMarkdown } from './markdown';
import { manualFiles, registryItemOf } from './registry';

/** The page's other sections: Markdown only Astro compiles, and a render of every playground. */
vi.mock('./guidance', () => ({ guidanceMarkdown: () => '' }));
vi.mock('./tokenUsage', () => ({ tokenUsage: () => ({ components: {} }) }));

const PEERS = new Set(['react', 'react-dom']);
const nameOf = (dependency: string) => dependency.replace(/(?<=.)@.*$/, '');
const importedPackages = (code: string) =>
  [...code.matchAll(/^(?:import|(?:import|export|\}).* from) '([^'.][^']*)';$/gm)]
    .map(([, source]) => source)
    .filter((source) => !source.startsWith('@/'))
    .map((source) =>
      source
        .split('/')
        .slice(0, source.startsWith('@') ? 2 : 1)
        .join('/'),
    )
    .filter((name) => !PEERS.has(name));

describe('the registry item of a component page', () => {
  it.each(entries.map((entry) => [entry.id, entry] as const))(
    '%s installs its component by CLI and by hand',
    (_, entry) => {
      const item = registryItemOf(entry);
      const component = entry.sourceFiles[0].split('/').pop();
      const files = manualFiles(item).own.map((file) => file.path.split('/').pop());
      expect(files).toContain(component);
      expect(componentMarkdown(entry)).toContain(`npx wideset add ${item}\n`);
    },
  );

  it.each([
    ['checkbox-group', 'checkbox'],
    ['radio-button-group', 'radio-button'],
    ['icon-button', 'icon-button'],
  ])('%s is installed by the %s item', (page, item) => {
    expect(registryItemOf(entryById(page)!)).toBe(item);
  });

  it('refuses a component no item ships', () => {
    const page = { id: 'missing', sourceFiles: ['src/components/missing/Missing.tsx'] };
    expect(() => registryItemOf(page)).toThrow('No registry item ships');
  });
});

describe('the npm packages of a component page', () => {
  it.each(entries.map((entry) => [entry.id, entry] as const))(
    '%s lists every package its files import',
    (_, entry) => {
      const { own, shared, packages } = manualFiles(registryItemOf(entry));
      const listed = packages.map(nameOf);
      const imported = new Set(
        [...own, ...shared].flatMap((file) => importedPackages(file.content)),
      );
      expect([...imported].filter((name) => !listed.includes(name))).toEqual([]);
    },
  );

  it('lists each package once, with the version range the CLI installs', () => {
    const { packages } = manualFiles('inline-alert');
    expect(packages.length).toBeGreaterThan(0);
    expect(new Set(packages.map(nameOf)).size).toBe(packages.length);
    for (const dependency of packages) expect(dependency).toMatch(/^@?[^@]+@\^\d/);
  });

  it('includes packages that only the shared helpers import', () => {
    expect(manualFiles('inline-alert').packages.map(nameOf)).toEqual(
      expect.arrayContaining(['clsx', 'tailwind-merge']),
    );
  });
});
