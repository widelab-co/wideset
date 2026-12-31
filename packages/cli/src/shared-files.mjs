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

// `(run(), 2)` is one value and needs its parentheses. A comma inside a JSX element is text.
function isSequence(tokens, open, close) {
  const isJsx = tokens[open + 1] === '<';
  const end = tokens[close - 1] === ',' ? close - 1 : close;
  let depth = 0;
  let elements = 0;
  for (let index = open + 1; index < end; index += 1) {
    const [previous, token, next] = tokens.slice(index - 1, index + 2);
    if (isJsx && depth === 0) {
      if (token === '<') elements += next === '/' ? -1 : 1;
      if (token === '/' && next === '>' && previous !== '<') elements -= 1;
    }
    if ((elements ? '{' : '([{').includes(token)) depth += 1;
    if ((elements ? '}' : ')]}').includes(token)) depth -= 1;
    if (token === ',' && depth === 0 && elements === 0) return true;
  }
  return false;
}

// Around the one parameter of an arrow function, a whole expression, or JSX, parentheses change nothing.
function isFormatting(tokens, open, close) {
  const [before, first, after] = [tokens[open - 1], tokens[open + 1], tokens[close + 1]];
  if (after === '=>') return close - open === 2;
  if (isSequence(tokens, open, close)) return false;
  if (first === '<') return /^(?:=>|return|[=?:&|(,])$/.test(before);
  const isWhole =
    after === undefined || /^(?:[;:,)\]}]|(?!(?:as|satisfies|in|of|instanceof)$)\w+)$/.test(after);
  return isWhole && first !== '{' && /^(?:=>|return|[=?:])$/.test(before);
}

// Without the semicolon at `index` the code would mean something else: `return; run()`, `a; [1]` or
// `while (a); run()`. A formatter that leaves semicolons out keeps these, or ends the line instead.
// After the `}` of a block or a declaration it means nothing; after that of a value it may.
function isMeaningful(tokens, index, heads, blockEnds) {
  const [previous, next = '}'] = [tokens[index - 1], tokens[index + 1]];
  if (previous === ';' || blockEnds.has(index - 1)) return false;
  if (/^[([`+/<-]/.test(next)) return true;
  return (
    next !== '}' &&
    (/^(?:return|break|continue|yield|else)$/.test(previous) || heads.has(index - 1))
  );
}

// The text of a template stays as written, and so does a `${…}` with anything but plain code and strings.
const formatlessTemplate = (template) =>
  template.replace(/\\[\s\S]|\$\{((?:'[^'\\\n]*'|"[^"\\\n]*"|[^`'"{}\\])*)\}/g, (text, code) =>
    code === undefined ? text : `\${${formatless(code).join(' ')}}`,
  );

// Stands for a line break before `++` or `--`, which ends a statement unless the line before goes on.
const LINE_BREAK = '\u23ce';
const GOES_ON = /^(?:[^\w$)\]}'"`]|=>|else|do|typeof|void|delete|await|case|in|of|instanceof)$/;

// The word before the `(` at `open`, unless it names a method: `if (a)`, but not `.catch(a)`.
const keywordOf = (tokens, open) => (tokens[open - 2] === '.' ? undefined : tokens[open - 1]);

// The tokens with a `;` for each such break that ends a statement, and the `)` of each `if (…)` and so on.
function statementsOf(code) {
  const tokens = [];
  const heads = new Set();
  const open = [];
  for (const token of tokensOf(code)) {
    const last = tokens.length - 1;
    if (token === LINE_BREAK) {
      if (last >= 0 && !GOES_ON.test(tokens[last]) && !heads.has(last)) tokens.push(';');
      continue;
    }
    if (token === '(') open.push(tokens.length);
    if (token === ')' && /^(?:if|while|for|switch|catch)$/.test(keywordOf(tokens, open.pop())))
      heads.add(tokens.length);
    tokens.push(token);
  }
  return { tokens, heads };
}

// `function a() {}` as a statement, not the value in `b = function () {}`.
function isDeclaration(tokens, index) {
  if (!/^(?:function|class|interface|enum|namespace)$/.test(tokens[index])) return false;
  if (!/^(?:[\w$]+|[*{(])$/.test(tokens[index + 1])) return false;
  let before = index - 1;
  while (/^(?:async|abstract|declare|const)$/.test(tokens[before])) before -= 1;
  return !/^(?:[^\w$;{})\]'"`]|=>|return|yield|typeof|void|delete|await|new|throw|case|in|of|instanceof|extends)$/.test(
    tokens[before],
  );
}

// After one of these a `{` starts an object type, not the body of a declaration.
const BEFORE_TYPE = /^(?:[:|&<,=?]|=>|is|keyof|extends)$/;

// What stays the same when shadcn writes the project's import alias and when a formatter runs.
function formatless(code) {
  const { tokens, heads } = statementsOf(
    outsideStrings(
      withoutComments(code),
      /\b(?:return|break|continue|yield)(?=[^\S\n]*\n)|\n\s*(?=\+\+|--)/,
      (text) => (text.trim() ? `${text};` : LINE_BREAK),
    ),
  );
  const blockEnds = new Set();
  const dropped = new Set();
  const open = [];
  const openBraces = [];
  const bodies = new Set();
  let declaredAt;
  tokens.forEach((token, index) => {
    const isTrailingComma =
      token === ',' &&
      tokens[index - 1] !== '[' &&
      [')', ']', '}', '>'].includes(tokens[index + 1]);
    const isLeadingPipe = token === '|' && ['=', ':', '<', '(', ','].includes(tokens[index - 1]);
    const isInLoopHead = keywordOf(tokens, open.at(-1)) === 'for';
    const isOptional =
      token === ';' && !isInLoopHead && !isMeaningful(tokens, index, heads, blockEnds);
    if (isOptional || isTrailingComma || isLeadingPipe) dropped.add(index);
    if (token === '(') open.push(index);
    const depth = open.length + openBraces.length;
    if (isDeclaration(tokens, index)) declaredAt = depth;
    if (token === ';' && declaredAt === depth) declaredAt = undefined;
    if (token === '{') {
      if (declaredAt === depth && !BEFORE_TYPE.test(tokens[index - 1])) {
        bodies.add(index);
        declaredAt = undefined;
      }
      openBraces.push(index);
    }
    if (token === '}') {
      const start = openBraces.pop();
      if (
        bodies.has(start) ||
        heads.has(start - 1) ||
        /^(?:else|do|try|catch|finally)$/.test(tokens[start - 1])
      )
        blockEnds.add(index);
    }
    if (token !== ')') return;
    const start = open.pop();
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
