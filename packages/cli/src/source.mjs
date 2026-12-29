/*
  Just enough of a TypeScript scanner to read the components a project has installed. A quoted string
  ends on its own line and does not start inside a word, so `Don't` in JSX text is not taken for one.
*/
const COMMENT = /\/\*[\s\S]*?\*\/|(?<![\\:])\/\/.*/;

// A template may hold another one in its `${…}`; two levels are enough for our components.
const TEMPLATE = /`(?:\\.|[^`\\])*`/.source;
const NESTED = `\`(?:\\\\.|\\$\\{(?:[^\`{}]|\\{[^\`{}]*\\}|${TEMPLATE})*\\}|\\$(?!\\{)|[^\`\\\\$])*\``;
export const STRING = new RegExp(
  `(?<!\\w)'(?:\\\\.|[^'\\\\\\n])*'|"(?:\\\\.|[^"\\\\\\n])*"|${NESTED}|${TEMPLATE}`,
);

const COMMENT_OR_STRING = new RegExp(`(${COMMENT.source})|${STRING.source}`, 'g');
const TOKEN = new RegExp(`${STRING.source}|[\\w$]+|=>|[^\\s\\w$]`, 'g');

/** The code without its comments; `//` inside a string stays. */
export const withoutComments = (code) =>
  code.replace(COMMENT_OR_STRING, (text, comment) => (comment ? ' ' : text));

/** The code with `change` applied to everything but its strings. */
export const outsideStrings = (code, pattern, change) =>
  code.replace(new RegExp(`(${STRING.source})|${pattern.source}`, 'g'), (text, string) =>
    string ? text : change(text),
  );

/** The strings, words and signs of code without comments. */
export const tokensOf = (code) => code.match(TOKEN) ?? [];

/** The code from the bracket at `open` to the one that closes it. */
export function bracketed(code, open) {
  let depth = 0;
  for (const { 0: token, index } of code
    .slice(open)
    .matchAll(new RegExp(`${STRING.source}|[([{}\\])]`, 'g'))) {
    if ('([{'.includes(token)) depth += 1;
    if (')]}'.includes(token)) depth -= 1;
    if (depth === 0) return code.slice(open, open + index + 1);
  }
  return code.slice(open);
}
