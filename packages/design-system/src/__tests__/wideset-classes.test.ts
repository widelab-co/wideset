import { describe, expect, it } from 'vitest';

import { widesetClassesIn } from './wideset-classes';

describe('widesetClassesIn', () => {
  it.each([
    {
      name: 'a class in a component file',
      file: 'src/components/card/Card.tsx',
      text: '<div className={cn("gap-ws-4 text-sm", className)} />',
      classes: ['gap-ws-4'],
    },
    {
      name: 'a class in a starting point',
      file: 'src/blocks/inbox/inbox.tsx',
      text: '<h2 className="typography-title-sm">Inbox</h2>',
      classes: ['typography-title-sm'],
    },
    {
      name: 'a class in fenced code in a spec, not in its prose',
      file: 'specs/components/card.md',
      text: 'Pad with p-ws-prose.\n\n```tsx\n<Card className="p-ws-6" />\n```\n',
      classes: ['p-ws-6'],
    },
    {
      name: 'a class in a spec with CRLF line endings',
      file: 'specs/components/card.md',
      text: '```tsx\r\np-ws-6\r\n```\r\np-ws-prose\r\n',
      classes: ['p-ws-6'],
    },
    {
      name: 'a class in a spec fenced with tildes',
      file: 'specs/components/card.md',
      text: '~~~tsx\n<Card className="p-ws-6" />\n~~~\n',
      classes: ['p-ws-6'],
    },
    {
      name: 'a class in a longer fence containing shorter and different markers',
      file: 'specs/components/card.md',
      text: '````tsx\n```\n~~~\np-ws-6\n`````\np-ws-prose\n',
      classes: ['p-ws-6'],
    },
    {
      name: 'only code when a backtick appears in a fence info string in prose',
      file: 'specs/components/card.md',
      text: '```a`b\np-ws-prose\n```tsx\np-ws-6\n```\n',
      classes: ['p-ws-6'],
    },
    {
      name: 'a class with an opacity modifier and a class with important removed',
      file: 'src/components/card/Card.tsx',
      text: '"bg-ws-static-strong/50 p-ws-6!"',
      classes: ['bg-ws-static-strong/50', 'p-ws-6'],
    },
    {
      name: 'a class after a variant, without the variant',
      file: 'src/components/input/Input.tsx',
      text: '"hover:bg-ws-dynamic-primary-hover placeholder:text-ws-static-subtle data-[state=open]:p-ws-2"',
      classes: ['bg-ws-dynamic-primary-hover', 'text-ws-static-subtle', 'p-ws-2'],
    },
    {
      name: 'an unknown Wideset class',
      file: 'src/components/badge/Badge.tsx',
      text: '"py-ws-md text-ws-static-muted"',
      classes: ['py-ws-md', 'text-ws-static-muted'],
    },
  ])('collects $name', ({ file, text, classes }) => {
    expect(widesetClassesIn(file, text)).toEqual(new Set(classes));
  });
});
