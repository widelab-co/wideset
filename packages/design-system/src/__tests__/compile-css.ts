import { execFileSync } from 'child_process';
import path from 'path';

const root = path.resolve(__dirname, '../..');

export const compileCss = (entry: string, inline = '', sources = '') => {
  const script = `
    const { default: postcss } = await import('postcss');
    const fs = await import('fs');
    const { createRequire } = await import('module');
    const [root, entry, inline, sources] = process.argv.slice(1);
    const from = root + '/src/styles/' + entry;
    const require = createRequire(root + '/postcss.config.cjs');
    const { plugins } = require('./postcss.config.cjs');
    const processor = postcss(Object.entries(plugins).map(([name, options]) => require(name)(options)));
    const source = postcss.parse(fs.readFileSync(from, 'utf-8'), { from });
    if (inline) {
      source.append(postcss.atRule({ name: 'source', params: 'inline("' + inline + '")' }));
    }
    source.append(sources);
    const { css } = await processor.process(source, { from });
    process.stdout.write(css);
  `;
  return execFileSync(
    process.execPath,
    ['--input-type=module', '-e', script, root, entry, inline, sources],
    {
      cwd: root,
      maxBuffer: 64 * 1024 * 1024,
    },
  ).toString();
};

const selectorOf = (base: string) => '.' + base.replace(/[^\w-]/g, (char) => `\\${char}`);

const isClassNameChar = (char = '') => /[\w\\-]/.test(char);

/** Whether `css` has a rule for the class `base`, matched as a whole selector, not a prefix of a longer class. */
export const hasRule = (css: string, base: string) => {
  const selector = selectorOf(base);
  for (let at = css.indexOf(selector); at !== -1; at = css.indexOf(selector, at + 1)) {
    if (!isClassNameChar(css[at + selector.length])) return true;
  }
  return false;
};
