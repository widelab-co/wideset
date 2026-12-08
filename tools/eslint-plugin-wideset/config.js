'use strict';

const RULE = 'wideset/no-child-identity';

const stripComments = (text) => {
  let output = '';
  let quote = null;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quote) {
      output += char;
      if (char === '\\') output += text[(i += 1)];
      else if (char === quote) quote = null;
    } else if (char === '"') {
      quote = char;
      output += char;
    } else if (char === '/' && text[i + 1] === '/') {
      while (i < text.length && text[i] !== '\n') i += 1;
      output += '\n';
    } else if (char === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      if (end === -1) throw new Error('Unterminated block comment in .eslintrc.json');
      i = end + 1;
    } else output += char;
  }
  return output;
};

const childIdentityExceptions = (eslintrcText) => {
  const config = JSON.parse(stripComments(eslintrcText));
  const enforced = (value) => ['error', 2].includes([].concat(value)[0]);
  const off = (config.overrides ?? []).filter(
    (override) => override.rules && RULE in override.rules && !enforced(override.rules[RULE]),
  );
  return off.flatMap((override) => [].concat(override.files));
};

module.exports = { childIdentityExceptions };
