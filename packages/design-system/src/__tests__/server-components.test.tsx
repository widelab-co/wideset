import { beforeAll, describe, expect, it } from 'vitest';

import {
  loadInEveryMode,
  type Mode,
  MODES,
  prerenderToMarkup,
  renderToMarkup,
} from './helpers/server-components';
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
  for (const mode of MODES) {
    const Example = loaded[mode][path];
    markup[mode] = `${await prerenderToMarkup(Example)}\n\n${await renderToMarkup(Example)}`;
  }
  return markup;
};

describe('server components', () => {
  it('lists only files that exist', () => {
    const existing = new Set(paths.map(fromSrc));
    expect([...knownPaths.keys()].filter((file) => !existing.has(file))).toEqual([]);
  });

  it.each(paths.map((path) => [fromSrc(path), path]))('%s', async (file, path) => {
    const { direct, wrapper, lazy } = await renderEveryWay(path);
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
});
