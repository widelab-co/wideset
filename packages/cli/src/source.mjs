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

// `//` and `/*` can also be part of a regular expression or of JSX text. A `/*` at the start of a line or
// after a brace is taken for a comment, and so is `//` at the start of a line.
const BLOCK_COMMENT = /(?<=^[^\S\n]*|\{[^\S\n]*)\/\*[\s\S]*?\*\//.source;
const OWN_LINE_COMMENT = /^[^\S\n]*\/\/.*/.source;
const LINE_COMMENT = /(?<=^|\s)\/\/.*$/.source;
const COMMENT_WITHOUT_STRINGS = `(?<=^|\\s)//(?:(?!${STRING.source}).)*$`;

const removing = (comment) => {
  const pattern = new RegExp(`(${comment})|${STRING.source}`, 'gm');
  return (code) => code.replace(pattern, (text, found) => (found === undefined ? text : ' '));
};
const TOKEN = new RegExp(`${STRING.source}|[\\w$]+|=>|\\+\\+|--|[^\\s\\w$]`, 'g');

/** The code without block comments and without `//` comments on their own line. */
export const withoutComments = removing(`${BLOCK_COMMENT}|${OWN_LINE_COMMENT}`);

const READINGS = [COMMENT_WITHOUT_STRINGS, LINE_COMMENT].map((comment) =>
  removing(`${BLOCK_COMMENT}|${comment}`),
);

/** The code without comments, read twice: a `//` with a string after it may be code or a comment. */
export const readingsOf = (code) => READINGS.map((read) => read(code));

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
