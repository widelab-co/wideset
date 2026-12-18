import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { RuleTester } = require('eslint');
const plugin = require('eslint-plugin-wideset');

const tester = new RuleTester({
  parser: require.resolve('@typescript-eslint/parser'),
  parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } },
});

const removed = (output: string, messageId = 'comment') => [
  { messageId, suggestions: [{ messageId: 'remove', output }] },
];

tester.run('wideset/no-comments', plugin.rules['no-comments'], {
  valid: [
    '/** The default size. */\nexport const size = "md";',
    '/** A tile. */\nconst Tile = () => null;\nexport { Tile };',
    '/** A tile. */\nconst Tile = () => null;\nexport default Tile;',
    'export interface TileProps {\n  /** The title. */\n  title?: string;\n}',
    'export type TileProps = { id: string } & {\n  /** The title. */\n  title?: string;\n};',
    {
      code: 'type Shared = {\n  /** The title. */\n  title?: string;\n};',
      options: [{ anyJsDoc: true }],
    },
    {
      code: '/** Sizes side by side. */\nimport { Tile } from "@wideset/react";\nexport default Tile;',
      options: [{ fileDoc: true }],
    },
    '// eslint-disable-next-line no-console\nconsole.log(1);',
    '// @ts-expect-error the type is wrong upstream\nfoo();',
    '// TODO(custom): a date range picker, which Wideset lacks\nexport const picker = 1;',
    '/// <reference types="vite/client" />\nexport {};',
    '// Keep: WebKit draws its own cancel button on a search field.\nconst reset = "appearance-none";',
    'const Tile = () => (\n  <div>\n    {/* Keep: Radix draws the scrollbar over the viewport. */}\n    <span />\n  </div>\n);',
  ],
  invalid: [
    {
      code: '// The default size.\nconst size = "md";',
      errors: removed('const size = "md";'),
    },
    {
      code: 'const size = "md"; // as in Figma',
      errors: removed('const size = "md";'),
    },
    {
      code: '/** Not exported. */\nconst size = "md";',
      errors: removed('const size = "md";'),
    },
    {
      code: 'export const tile = cva("", {\n  variants: {\n    /** The size. */\n    size: {},\n  },\n});',
      errors: removed('export const tile = cva("", {\n  variants: {\n    size: {},\n  },\n});'),
    },
    {
      code: 'type Shared = {\n  /** The title. */\n  title?: string;\n};',
      errors: removed('type Shared = {\n  title?: string;\n};'),
    },
    {
      code: 'export const Tile = () => (\n  <div>\n    {/* the title */}\n    <span />\n  </div>\n);',
      errors: removed('export const Tile = () => (\n  <div>\n    <span />\n  </div>\n);'),
    },
    {
      code: 'import { Tile } from "@wideset/react";\n/** Not the file description. */\nconst a = 1;\nexport default Tile;',
      options: [{ fileDoc: true }],
      errors: removed('import { Tile } from "@wideset/react";\nconst a = 1;\nexport default Tile;'),
    },
    {
      code: '// Keep: browsers do not apply :hover during a native drag,\n// so the hover look is set by hand.\nconst drag = true;',
      errors: [
        ...removed('// so the hover look is set by hand.\nconst drag = true;', 'keepLine'),
        ...removed(
          '// Keep: browsers do not apply :hover during a native drag,\nconst drag = true;',
        ),
      ],
    },
    {
      code: `// Keep: ${'a fact about a browser that goes on and on '.repeat(3)}\nconst a = 1;`,
      errors: removed('const a = 1;', 'keepLine'),
    },
    {
      code: '// Keep: Radix moves focus on mount.\n\nconst a = 1;',
      errors: removed('\nconst a = 1;', 'keepAbove'),
    },
    {
      code: '// Keep: Figma pins the row to Size/14.\nconst a = 1;',
      errors: removed('const a = 1;', 'keepHistory'),
    },
  ],
});
