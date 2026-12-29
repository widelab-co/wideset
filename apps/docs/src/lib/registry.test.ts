import { describe, expect, it } from 'vitest';

import { entries } from './catalog';
import { manualFiles } from './registry';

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

describe('manualFiles', () => {
  it.each(entries.map((entry) => entry.id))('%s lists every package its files import', (id) => {
    const { own, shared, packages } = manualFiles(id);
    const listed = packages.map(nameOf);
    const imported = new Set([...own, ...shared].flatMap((file) => importedPackages(file.content)));
    expect([...imported].filter((name) => !listed.includes(name))).toEqual([]);
  });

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
