/*
  The files of other registry items that a new component imports: icon-types, motion, Button and so
  on. shadcn leaves the copies a project already has, so a component from the current registry can end
  up next to shared files from an older one, import a name they do not export, and break the build.
*/
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { fetchItem } from './registry.mjs';
import { dependencyName, withDependencies } from './stylesheets.mjs';

const isCode = ({ target }) => /\.tsx?$/.test(target ?? '');

// What stays the same when shadcn writes the project's import alias and when a formatter runs.
const codeOnly = (text) =>
  text
    .replace(/(['"])[^'"\s]*\/wideset\//g, '$1wideset/')
    .replace(/["`]/g, "'")
    .replace(/[\s;,()]+/g, '');

export const isSameCode = (a, b) => codeOnly(a) === codeOnly(b);

/**
 * The files `names` need, as they are before shadcn runs. The function it returns lists, once shadcn
 * is done, the items whose kept files differ from the registry's and are used by a file it wrote.
 */
export async function presentSharedFiles({ cwd, srcDir, names, items, base, fetchImpl }) {
  const read = ({ target }) => {
    const path = join(cwd, srcDir, target);
    return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
  };
  const needed = withDependencies(names, items);
  const used = items
    .filter(({ name }) => needed.has(name))
    .map((item) => ({ ...item, files: (item.files ?? []).filter(isCode) }))
    .filter(({ files }) => files.length);
  const present = used.filter(({ files }) => files.some((file) => read(file) !== undefined));
  const fetched = await Promise.all(present.map(({ name }) => fetchItem(base, name, fetchImpl)));
  const registry = new Map(
    fetched.flatMap(({ files }) => files.map(({ target, content }) => [target, content])),
  );
  const before = new Map(
    used.flatMap(({ files }) => files.map((file) => [file.target, read(file)])),
  );

  return () => {
    const written = used.filter(({ files }) =>
      files.some((file) => read(file) !== before.get(file.target)),
    );
    const imported = new Set(
      written.flatMap(({ name, registryDependencies = [] }) => [
        name,
        ...registryDependencies.map(dependencyName),
      ]),
    );
    return present
      .filter(({ name }) => imported.has(name))
      .map(({ name, files }) => ({
        name,
        paths: files
          .filter((file) => {
            const current = read(file);
            return current !== undefined && !isSameCode(current, registry.get(file.target) ?? '');
          })
          .map(({ target }) => (srcDir === '.' ? target : `${srcDir}/${target}`)),
      }))
      .filter(({ paths }) => paths.length);
  };
}
