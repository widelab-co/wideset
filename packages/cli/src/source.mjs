/*
  Just enough of a TypeScript scanner to read the components a project has installed. A quoted string
  ends on its own line and does not start inside a word, so `Don't` in JSX text is not taken for one.
*/

// A template may hold another one in its `${…}`; two levels are enough for our components.
const TEMPLATE = /`(?:\\.|[^`\\])*`/.source;
const NESTED = `\`(?:\\\\.|\\$\\{(?:[^\`{}]|\\{[^\`{}]*\\}|${TEMPLATE})*\\}|\\$(?!\\{)|[^\`\\\\$])*\``;
export const STRING = new RegExp(
  `(?<!\\w)'(?:\\\\.|[^'\\\\\\n])*'|"(?:\\\\.|[^"\\\\\\n])*"|${NESTED}|${TEMPLATE}`,
);

// `//` and `/*` can also be part of a regular expression or of JSX text. These are surely comments: `//`
// at the start of a line, and `/*` there or after a brace.
const COMMENT = /^[^\S\n]*\/\/.*|(?<=^[^\S\n]*|\{[^\S\n]*)\/\*[\s\S]*?\*\//.source;
const TRAILING_COMMENT = `(?<=\\s)//(?:(?!${STRING.source}).)*$`;

const removing = (comment) => {
  const pattern = new RegExp(`(${comment})|${STRING.source}`, 'gm');
  return (code) => code.replace(pattern, (text, found) => (found === undefined ? text : ' '));
};
const TOKEN = new RegExp(`${STRING.source}|[\\w$]+|=>|[^\\s\\w$]`, 'g');

/** The code without what is surely a comment. */
export const withoutComments = removing(COMMENT);

/** Also without the `//` at the end of a line of code, unless a string follows it: that may be code. */
export const withoutTrailingComments = removing(`${COMMENT}|${TRAILING_COMMENT}`);

/** The code with `change` applied to everything but its strings. */
export const outsideStrings = (code, pattern, change) =>
  code.replace(new RegExp(`(${STRING.source})|${pattern.source}`, 'g'), (text, string) =>
    string ? text : change(text),
  );

/** The strings, words and signs of the code. */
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
