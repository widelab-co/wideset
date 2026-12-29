/*
  Just enough of a TypeScript scanner to read the components a project has installed. A quoted string
  ends on its own line and does not start inside a word, so `Don't` in JSX text is not taken for one.
*/
const COMMENT = /\/\*[\s\S]*?\*\/|(?<![\\:])\/\/.*/;
export const STRING = /(?<!\w)'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/;

const COMMENT_OR_STRING = new RegExp(`(${COMMENT.source})|${STRING.source}`, 'g');
const TOKEN = new RegExp(`${STRING.source}|[\\w$]+|=>|[^\\s\\w$]`, 'g');

/** The code without its comments; `//` inside a string stays. */
export const withoutComments = (code) =>
  code.replace(COMMENT_OR_STRING, (text, comment) => (comment ? ' ' : text));

/** The code without its comments and whitespace, as a list of strings, words and signs. */
export const tokensOf = (code) => withoutComments(code).match(TOKEN) ?? [];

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
