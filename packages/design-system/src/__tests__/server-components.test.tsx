import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import {
  loadInEveryMode,
  type Mode,
  MODES,
  prerenderToMarkup,
  renderToMarkup,
} from './helpers/server-components';
import { knownFailures } from './server-components/known-failures';

/*
  Every example, and every fixture in server-components/fixtures/, must look the same whether
  its Wideset parts are written directly, wrapped in a component of the consumer's own, or come
  from a Server Component (React.lazy stands in for that, no Next.js build needed). A parent that
  recognises its parts by type breaks the last two without an error.

  Examples cover what the docs show; a fixture covers a composition no example uses.
  known-failures.ts lists what is still broken. It can only shrink: a listed file that renders
  the same everywhere fails here until it leaves the list.
*/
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

// The server's HTML and the page after hydration, joined: a part may be right in one and not
// the other (an id that only an effect fills in reaches the HTML too late).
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
