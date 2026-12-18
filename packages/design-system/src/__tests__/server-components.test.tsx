import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import { loadInEveryMode, type Mode, MODES, serverAndHydrated } from './helpers/server-components';
import { knownFailures } from './server-components/known-failures';

const loaders = {
  ...import.meta.glob('../components/*/examples/*/*.tsx'),
  ...import.meta.glob('./server-components/fixtures/*.tsx'),
};
const fromSrc = (path: string) => path.replace(/^\.\.\//, '').replace(/^\.\//, '__tests__/');
const paths = Object.keys(loaders);
const knownPaths = new Map(
  Object.entries(knownFailures).flatMap(([component, files]) =>
    files.map((file) => [file, component] as const),
  ),
);

let loaded: Awaited<ReturnType<typeof loadInEveryMode>>;
beforeAll(async () => {
  loaded = await loadInEveryMode(loaders);
}, 60_000);

const renderEveryWay = async (path: string) => {
  const markup = {} as Record<Mode, string>;
  const recovered = {} as Record<Mode, unknown[]>;
  const logged = {} as Record<Mode, string[]>;
  for (const mode of MODES) {
    const result = await serverAndHydrated(loaded[mode][path]);
    markup[mode] = `${result.server}\n\n${result.hydrated}`;
    recovered[mode] = result.recovered;
    logged[mode] = result.logged;
  }
  return { ...markup, recovered, logged };
};

describe('server components', () => {
  it('lists only files that exist', () => {
    const existing = new Set(paths.map(fromSrc));
    expect([...knownPaths.keys()].filter((file) => !existing.has(file))).toEqual([]);
  });

  it.each(paths.map((path) => [fromSrc(path), path]))('%s', async (file, path) => {
    const { direct, wrapper, lazy, recovered, logged } = await renderEveryWay(path);
    expect(recovered, 'hydration recovered from a mismatch').toEqual({
      direct: [],
      wrapper: [],
      lazy: [],
    });
    expect(logged, 'console errors or warnings on the server or while hydrating').toEqual({
      direct: [],
      wrapper: [],
      lazy: [],
    });
    const component = knownPaths.get(file);
    if (component) {
      expect(
        wrapper !== direct || lazy !== direct,
        `${file} now renders the same every way: remove it from known-failures.ts (${component})`,
      ).toBe(true);
      return;
    }
    expect(wrapper, 'parts wrapped in a component of the consumer').toBe(direct);
    expect(lazy, 'parts from a Server Component (React.lazy)').toBe(direct);
  });

  it("names every known failure in the docs' Next.js section", () => {
    const docs = readFileSync(
      resolve(__dirname, '../../../../apps/docs/src/content/docs/installation.mdx'),
      'utf8',
    );
    const note =
      /\{\/\* known-failures:start \*\/\}([\s\S]*?)\{\/\* known-failures:end \*\/\}/.exec(docs);
    expect(note, 'the known-failures note in installation.mdx').not.toBeNull();
    const named = [...(note?.[1] ?? '').matchAll(/`(\w+)`/g)].map(([, name]) => name);
    expect(named.filter((name) => /^[A-Z]/.test(name)).sort()).toEqual(
      Object.keys(knownFailures).sort(),
    );
  });
});
