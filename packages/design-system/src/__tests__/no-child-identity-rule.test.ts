import { createRequire } from 'node:module';
import { resolve } from 'node:path';

import { describe, it } from 'vitest';

const require = createRequire(import.meta.url);
const { RuleTester } = require('eslint');
const rule = require(
  resolve(__dirname, '../../../../tools/eslint-plugin-wideset/rules/no-child-identity.js'),
);

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  parser: require.resolve('@typescript-eslint/parser'),
  parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } },
});

const error = { messageId: 'identity' };

tester.run('wideset/no-child-identity', rule, {
  valid: [
    "if (event.type === 'click') {}",
    'if (child.type !== `${prefix}-item`) {}',
    'if (child.type === Fragment) {}',
    'if (children.type !== React.Fragment) {}',
    "switch (action.type) { case 'open': break; }",
    "Button.displayName = 'Button';",
    'const kind = input.type;',
  ],
  invalid: [
    { code: 'if (child.type === Part) {}', errors: [error] },
    { code: 'if (Part !== child.type) {}', errors: [error] },
    { code: "if (child['type'] === Part) {}", errors: [error] },
    { code: 'if ((child.type as unknown) === Card.Header) {}', errors: [error] },
    { code: "switch (child.type) { case Part: break; case 'x': break; }", errors: [error] },
    { code: 'const name = child.type.displayName;', errors: [error] },
  ],
});
