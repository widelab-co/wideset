/*
  The compiled stylesheets the registry installs next to the components: styles/wideset.css and,
  for blocks, styles/wideset-blocks.css. One file serves every installed component, so `add` has to
  know whether the project's copy has the classes a new component uses, and whether the registry's
  copy still has the ones the installed components use.
*/
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { fetchItem } from './registry.mjs';

// The items whose classes each stylesheet is compiled from.
const COVERS = {
  styles: /^registry:(ui|component|lib)$/,
  'block-styles': /^registry:block$/,
};

// Written by the registry build (packages/design-system/scripts/build-registry.mjs).
const STAMP = /^\/\* wideset:sha256-([0-9a-f]{64})[^*]*\*\/\n/;

const withUnixNewlines = (text) => text.replace(/\r\n/g, '\n');

export const isSameText = (a, b) => withUnixNewlines(a) === withUnixNewlines(b);

/** Whether the file is exactly as the registry shipped it. Files older than the stamp are not. */
export function isUntouched(css) {
  const text = withUnixNewlines(css);
  const stamp = STAMP.exec(text);
  if (!stamp) return false;
  return createHash('sha256').update(text.slice(stamp[0].length)).digest('hex') === stamp[1];
}

const classesIn = (css) =>
  new Set([...css.matchAll(/\.((?:\\.|[\w-])+)/g)].map(([, name]) => name.replace(/\\(.)/g, '$1')));

// Single words are left out: `container` or `table` in a component is a prop or a tag far more
// often than a class. So are keys of arrays: that is how the tailwind-merge config names its groups.
const classesUsedIn = (source) =>
  source
    .replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '')
    .replace(/data-slot(?:=|['"]:\s*)['"][^'"]*['"]/g, '')
    .replace(/['"][^'"\n]*['"]:\s*(?=\[)/g, '')
    .split(/[\s'"`]+/)
    .filter((word) => /[-:[]/.test(word));

/** Names of the installed items that use a class `from` has and `to` does not. */
export function itemsLosingClasses(installed, from, to) {
  const kept = classesIn(to);
  const lost = new Set([...classesIn(from)].filter((name) => !kept.has(name)));
  if (!lost.size) return [];
  return installed
    .filter(({ sources }) =>
      sources.some((source) => classesUsedIn(source).some((name) => lost.has(name))),
    )
    .map(({ name }) => name);
}

function installedItems(cwd, srcDir, items) {
  return items
    .map((item) => ({
      name: item.name,
      sources: (item.files ?? [])
        .map((file) => join(cwd, srcDir, file.target))
        .filter((path) => existsSync(path))
        .map((path) => readFileSync(path, 'utf8')),
    }))
    .filter(({ sources }) => sources.length);
}

const dependencyName = (address) => address.replace(/^.*\//, '').replace(/\.json$/, '');

function withDependencies(names, items) {
  const byName = new Map(items.map((item) => [item.name, item]));
  const seen = new Set();
  const visit = (name) => {
    if (seen.has(name)) return;
    seen.add(name);
    (byName.get(name)?.registryDependencies ?? []).map(dependencyName).forEach(visit);
  };
  names.forEach(visit);
  return seen;
}

/** The stylesheets `names` need that the project already has, each with the registry's version. */
export async function presentStylesheets({ cwd, srcDir, names, items, base, fetchImpl }) {
  const needed = withDependencies(names, items);
  const found = [];
  for (const name of Object.keys(COVERS).filter((item) => needed.has(item))) {
    const file = items.find((item) => item.name === name)?.files?.[0];
    if (!file) continue;
    const { target } = file;
    const path = srcDir === '.' ? target : `${srcDir}/${target}`;
    if (!existsSync(join(cwd, path))) continue;
    const item = await fetchItem(base, name, fetchImpl);
    found.push({
      name,
      path,
      // shadcn's questions name the registry's own file, not the one in the project.
      shadcnName: file.path.replace(/^.*\//, ''),
      registry: item.files[0].content,
      // Written here and not by shadcn, which would replace the item's dependencies as well.
      update: () => writeFileSync(join(cwd, path), item.files[0].content),
      // What `add <names> --overwrite` replaces besides the files of `names`.
      alsoReplaced: (requested) => {
        const all = withDependencies(requested, items);
        return installedItems(
          cwd,
          srcDir,
          items.filter((other) => all.has(other.name) && !requested.includes(other.name)),
        ).map((other) => other.name);
      },
      before: readFileSync(join(cwd, path), 'utf8'),
      read: () => readFileSync(join(cwd, path), 'utf8'),
      losingClasses: (from, to) =>
        itemsLosingClasses(
          installedItems(
            cwd,
            srcDir,
            items.filter(({ type }) => COVERS[name].test(type)),
          ),
          from,
          to,
        ),
    });
  }
  return found;
}
