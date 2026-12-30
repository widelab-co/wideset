import { createRequire } from 'node:module';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { ESLint } = require('eslint');

const ROOT = resolve(__dirname, '../../../..');
const eslint = new ESLint({ cwd: ROOT });

const forwardRefErrors = async (code: string, file: string) => {
  const [result] = await eslint.lintText(code, {
    filePath: resolve(ROOT, 'packages/design-system/src', file),
  });
  return result.messages.filter(
    ({ ruleId, message, fatal }: { ruleId: string | null; message: string; fatal?: boolean }) =>
      fatal || (ruleId === 'no-restricted-syntax' && message.startsWith('Take ref as a prop')),
  );
};

describe('the ESLint config rejects forwardRef', () => {
  it.each([
    'components/button/Button.tsx',
    'components/avatar/examples/avatar/default.tsx',
    'blocks/ai-chat/composer.tsx',
  ])('in %s', async (file) => {
    expect(await forwardRefErrors("import { forwardRef } from 'react';\n", file)).toHaveLength(1);
    expect(
      await forwardRefErrors("import { forwardRef as withRef } from 'react';\n", file),
    ).toHaveLength(1);
    expect(
      await forwardRefErrors(
        "import * as React from 'react';\nexport const Tile = React.forwardRef(() => null);\n",
        file,
      ),
    ).toHaveLength(1);
  });

  it('and accepts ref as a prop', async () => {
    const code =
      "import type { ComponentProps } from 'react';\nexport const Tile = ({ ref, ...props }: ComponentProps<'div'>) => <div ref={ref} {...props} />;\n";
    expect(await forwardRefErrors(code, 'components/button/Button.tsx')).toEqual([]);
  });
});
