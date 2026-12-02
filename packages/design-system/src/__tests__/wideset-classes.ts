import fs from 'fs';
import path from 'path';

const FENCED_CODE =
  /^ {0,3}(([`~])\2{2,})(?!\2)(?:(?<=~)[^\r\n]*|[^`\r\n]*)\r?\n([\s\S]*?)^ {0,3}\1\2*[ \t]*\r?$/gm;

const CANDIDATE = /(?:\[[^\]\s]*\]|[^\s'"`{}<>,;=\\])+/g;

const NAME = String.raw`-?[a-z][a-z0-9]*(?:-[a-z0-9]+)*`;
const WORD_VALUE = String.raw`[a-z0-9](?:[\w.-]*\w)?`;
const ARBITRARY_VALUE = String.raw`\[[^\]\s]+\]`;
const VARIABLE_VALUE = String.raw`\(--[\w-]+\)`;
const MODIFIER = String.raw`/[\w.%[\]()-]+`;
const UTILITY = new RegExp(
  `^${NAME}-(?:${WORD_VALUE}|${ARBITRARY_VALUE}|${VARIABLE_VALUE})(?:${MODIFIER})?$`,
);

const WIDESET = /(?:^|-)typography-|-ws-/;

const fencedCode = (markdown: string) =>
  Array.from(markdown.matchAll(FENCED_CODE), (match) => match[3]).join('\n');

const withoutVariants = (candidate: string) => {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < candidate.length; i++) {
    const char = candidate[i];
    if (char === '[' || char === '(') depth++;
    else if (char === ']' || char === ')') depth--;
    else if (char === ':' && depth === 0) start = i + 1;
  }
  return candidate.slice(start);
};

const baseClass = (candidate: string) =>
  withoutVariants(candidate).replace(/^!|!$/g, '').replace(/\.$/, '');

export const widesetClassesIn = (file: string, text: string) => {
  const code = file.endsWith('.md') ? fencedCode(text) : text;
  return new Set(
    (code.match(CANDIDATE) ?? [])
      .map(baseClass)
      .filter((base) => UTILITY.test(base) && WIDESET.test(base)),
  );
};

const filesUnder = (dir: string, keep: (file: string) => boolean): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === '__snapshots__' ? [] : filesUnder(full, keep);
    return keep(full) ? [full] : [];
  });

const isScannedSource = (file: string) =>
  /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file) && !file.includes('__tests__');

export const widesetClassUsage = (root: string) => {
  const files = [
    ...filesUnder(path.join(root, 'src'), isScannedSource),
    ...filesUnder(path.join(root, 'specs'), (file) => file.endsWith('.md')),
  ];
  const usage = new Map<string, Set<string>>();
  for (const file of files) {
    for (const base of widesetClassesIn(file, fs.readFileSync(file, 'utf-8'))) {
      const users = usage.get(base) ?? new Set();
      users.add(path.relative(root, file));
      usage.set(base, users);
    }
  }
  return usage;
};
