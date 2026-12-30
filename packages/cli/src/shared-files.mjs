/*
  The files of other registry items that a new component imports: icon-types, motion, Button and so
  on. shadcn leaves the copies a project already has, so a component from the current registry can end
  up next to shared files from an older one, import a name they do not export, and break the build.
*/
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { fetchItem } from './registry.mjs';
import { outsideStrings, tokensOf, withoutComments } from './source.mjs';
import { dependencyName, withDependencies } from './stylesheets.mjs';

const isCode = ({ target }) => /\.tsx?$/.test(target ?? '');

// Around the one parameter of an arrow function, a whole expression, or JSX, parentheses change nothing.
function isFormatting(tokens, open, close) {
  const [before, first, after] = [tokens[open - 1], tokens[open + 1], tokens[close + 1]];
  if (after === '=>') return close - open === 2;
  if (first === '<') return /^(?:=>|return|[=?:&|(,])$/.test(before);
  const isWhole =
    after === undefined || /^(?:[;:,)\]}]|(?!(?:as|satisfies|in|of|instanceof)$)\w+)$/.test(after);
  return isWhole && first !== '{' && /^(?:=>|return|[=?:])$/.test(before);
}

// Without the semicolon at `index` the code would mean something else: `return; run()`, `a; [1]` or
// `while (a); run()`. A formatter that leaves semicolons out keeps these, or ends the line instead.
function isMeaningful(tokens, index, loopHeads) {
  const [previous, next = '}'] = [tokens[index - 1], tokens[index + 1]];
  if (previous === ';' || previous === '}') return false;
  if (/^[([`+/<-]/.test(next)) return true;
  return (
    next !== '}' && (/^(?:return|break|continue|else)$/.test(previous) || loopHeads.has(index - 1))
  );
}

// The text of a template stays as written, and so does a `${…}` with anything but plain code and strings.
const formatlessTemplate = (template) =>
  template.replace(/\\[\s\S]|\$\{((?:'[^'\\\n]*'|"[^"\\\n]*"|[^`'"{}\\])*)\}/g, (text, code) =>
    code === undefined ? text : `\${${formatless(code).join(' ')}}`,
  );

// What stays the same when shadcn writes the project's import alias and when a formatter runs.
function formatless(code) {
  const tokens = tokensOf(
    outsideStrings(
      withoutComments(code),
      /\b(?:return|break|continue)(?=[^\S\n]*\n)/,
      (word) => `${word};`,
    ),
  );
  const loopHeads = new Set();
  const dropped = new Set();
  const open = [];
  tokens.forEach((token, index) => {
    const isTrailingComma = token === ',' && [')', ']', '}', '>'].includes(tokens[index + 1]);
    const isLeadingPipe = token === '|' && ['=', ':', '<', '(', ','].includes(tokens[index - 1]);
    const isInLoopHead = tokens[open.at(-1) - 1] === 'for';
    const isOptional = token === ';' && !isInLoopHead && !isMeaningful(tokens, index, loopHeads);
    if (isOptional || isTrailingComma || isLeadingPipe) dropped.add(index);
    if (token === '(') open.push(index);
    if (token !== ')') return;
    const start = open.pop();
    if (/^(?:if|while|for)$/.test(tokens[start - 1])) loopHeads.add(index);
    if (isFormatting(tokens, start, index)) dropped.add(start).add(index);
  });
  return tokens
    .filter((_, index) => !dropped.has(index))
    .map((token, index, kept) => {
      if (token.startsWith('`')) return formatlessTemplate(token);
      if (!/^['"]./.test(token)) return token;
      const text = token.slice(1, -1).replace(/\\(['"])/g, '$1');
      const isImport = /^(?:from|import)$/.test(kept[index - 1]);
      return JSON.stringify(isImport ? text.replace(/^.*\/wideset\//, 'wideset/') : text);
    });
}

export function isSameCode(a, b) {
  const [left, right] = [formatless(a), formatless(b)];
  return left.length === right.length && left.every((token, index) => token === right[index]);
}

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
