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
import { bracketed, STRING, withoutTrailingComments } from './source.mjs';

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

const isCompound = (word) => /[-:[]/.test(word);

// Where our components write classes: `className={…}`, `cn(…)`, `clsx(…)`, `cva(…)`, and objects named
// `…Variants` or `…ClassNames`. In the last two `pills: 'hidden'` is a class, but `preset: 'border'`
// is not when the file also has `preset: {`: `preset` is a variant and `border` one of its options.
const CLASS_EXPRESSION =
  /\bclassName=\{|\b(?:cn|clsx)\(|\bcva\(|\b\w*(?:Variants|ClassNames)\s*=\s*\{/g;
const VALUE = new RegExp(`(?:([!=]==?\\s*)|([\\w$]+):\\s*)?(${STRING.source})`, 'g');

/** The code with every call in it cut down to the name of its function. */
function withoutCalls(code) {
  const call = code.search(/[\w$]\(/);
  if (call < 0) return code;
  const open = call + 1;
  return code.slice(0, open) + withoutCalls(code.slice(open + bracketed(code, open).length));
}

/** `hidden` in `cn({ hidden: !isOpen })`; not in `cn(cardVariants({ hidden: true }))`. */
function keysInClassLists(code) {
  return [...code.matchAll(/\b(?:cn|clsx)\(/g)].flatMap(({ 0: opening, index }) => {
    const list = bracketed(code, index + opening.length - 1);
    const objects = withoutCalls(list.replace(new RegExp(STRING, 'g'), "''"));
    return [...objects.matchAll(/[{,]\s*([\w$]+)\s*(?=[:,}])/g)].map(([, key]) => key);
  });
}

function wordsInClassExpressions(code) {
  const variants = new Set([...code.matchAll(/([\w$]+):\s*\{/g)].map(([, key]) => key));
  return [...code.matchAll(CLASS_EXPRESSION)].flatMap(({ 0: opening, index }) => {
    const isMap = !/^(?:className|cn\(|clsx\()/.test(opening);
    const expression = bracketed(code, index + opening.length - 1).replace(
      /([\w$]+):\s*\[[^[\]]*\]/g,
      (list, key) => (variants.has(key) ? '' : list),
    );
    return [...expression.matchAll(VALUE)]
      .filter(([, isCompared, key]) => !isCompared && (!key || (isMap && !variants.has(key))))
      .flatMap(([, , , text]) => text.split(/[\s'"`]+/));
  });
}

// A single word is a class only in a class expression or beside another class. Elsewhere `container`
// or `table` is a prop or a tag. Keys of arrays are left out: that is how the tailwind-merge config
// names its groups.
function classesUsedIn(source, known) {
  const code = withoutTrailingComments(source)
    .replace(/data-slot(?:=|['"]:\s*)['"][^'"]*['"]/g, '')
    .replace(/['"][^'"\n]*['"]:\s*(?=\[)/g, '');
  const listed = [...code.matchAll(/(className=)?(['"`])([^'"`\n]*)\2/g)]
    .map(([, isClassName, , text]) => ({ isClassName, words: text.split(/\s+/) }))
    .filter(
      ({ isClassName, words }) =>
        isClassName || words.some((word) => isCompound(word) && known.has(word)),
    )
    .flatMap(({ words }) => words);
  return [
    ...code.split(/[\s'"`]+/).filter(isCompound),
    ...listed,
    ...wordsInClassExpressions(code),
    ...keysInClassLists(code),
  ];
}

/** Names of the installed items that use a class `from` has and `to` does not. */
export function itemsLosingClasses(installed, from, to) {
  const known = classesIn(from);
  const kept = classesIn(to);
  const lost = new Set([...known].filter((name) => !kept.has(name)));
  if (!lost.size) return [];
  return installed
    .filter(({ sources }) =>
      sources.some((source) => classesUsedIn(source, known).some((name) => lost.has(name))),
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

export const dependencyName = (address) => address.replace(/^.*\//, '').replace(/\.json$/, '');

export function withDependencies(names, items) {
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

/** The installed items `add <names> --overwrite` replaces besides `names`. */
export function alsoReplaced(names, { cwd, srcDir, items }) {
  const all = withDependencies(names, items);
  const others = items.filter(({ name }) => all.has(name) && !names.includes(name));
  return installedItems(cwd, srcDir, others).map(({ name }) => name);
}

/** The stylesheets `names` need that the project already has, each with the registry's version. */
export async function presentStylesheets({ cwd, srcDir, names, items, base, fetchImpl }) {
  const needed = withDependencies(names, items);
  const present = Object.keys(COVERS)
    .filter((name) => needed.has(name))
    .map((name) => ({ name, file: items.find((item) => item.name === name)?.files?.[0] }))
    .filter(({ file }) => file)
    .map(({ name, file }) => ({
      name,
      file,
      path: srcDir === '.' ? file.target : `${srcDir}/${file.target}`,
    }))
    .filter(({ path }) => existsSync(join(cwd, path)));
  const fetched = await Promise.all(present.map(({ name }) => fetchItem(base, name, fetchImpl)));
  // The files are read only after every request: an edit saved meanwhile must not be missed.
  return present.map(({ name, file, path }, index) => {
    const item = fetched[index];
    return {
      name,
      path,
      // shadcn's questions name the registry's own file, not the one in the project.
      shadcnName: file.path.replace(/^.*\//, ''),
      registry: item.files[0].content,
      // Written here and not by shadcn, which would replace the item's dependencies as well.
      update: () => writeFileSync(join(cwd, path), item.files[0].content),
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
    };
  });
}
