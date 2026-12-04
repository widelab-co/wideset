import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import { allowed, toFix } from './server-components/child-identity-exceptions';

/*
  A component does not recognise its children by type (`child.type === Part`) or by name
  (`displayName`): a part that comes from a Server Component or from a component of the
  consumer's own has neither, and the parent renders wrong without an error (AGENTS.md,
  Conventions, Behaviour). Parts read what they need from context; layout comes from CSS.

  This counts such reads per file and compares them with child-identity-exceptions.ts. A new
  read fails; a fixed one fails too, until the count there is lowered, so the list only shrinks.
*/
const SRC = resolve(__dirname, '..');
const COMPONENTS = join(SRC, 'components');
const SKIP = /\.(test|stories)\.tsx?$|\/examples\/|\/__snapshots__\//;

const files = (readdirSync(COMPONENTS, { recursive: true }) as string[])
  .map((file) => join(COMPONENTS, file))
  .filter((file) => /\.tsx?$/.test(file) && !SKIP.test(file));

const isLiteral = (node: ts.Node) =>
  ts.isStringLiteralLike(node) || ts.isNumericLiteral(node) || ts.isTemplateExpression(node);

const isTypeRead = (node: ts.Node) =>
  ts.isPropertyAccessExpression(node) && node.name.text === 'type';

/** `x.type ===/!== Something` (not a string: `event.type === 'click'` is fine) and `.displayName` reads. */
function countReads(file: string) {
  const sf = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  let count = 0;
  const visit = (node: ts.Node) => {
    if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind;
      const equality =
        op === ts.SyntaxKind.EqualsEqualsEqualsToken ||
        op === ts.SyntaxKind.ExclamationEqualsEqualsToken ||
        op === ts.SyntaxKind.EqualsEqualsToken ||
        op === ts.SyntaxKind.ExclamationEqualsToken;
      if (
        equality &&
        ((isTypeRead(node.left) && !isLiteral(node.right)) ||
          (isTypeRead(node.right) && !isLiteral(node.left)))
      )
        count += 1;
    }
    if (ts.isPropertyAccessExpression(node) && node.name.text === 'displayName') {
      const parent = node.parent;
      const assigned =
        ts.isBinaryExpression(parent) &&
        parent.left === node &&
        parent.operatorToken.kind === ts.SyntaxKind.EqualsToken;
      if (!assigned) count += 1;
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return count;
}

const found = Object.fromEntries(
  files
    .map((file) => [relative(SRC, file), countReads(file)] as const)
    .filter(([, count]) => count > 0),
);

describe('child identity', () => {
  it('finds the component files', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it('adds no new check of a child by type or displayName', () => {
    const expected = { ...toFix };
    for (const [file, { count }] of Object.entries(allowed)) expected[file] = count;
    const grown = Object.entries(found)
      .filter(([file, count]) => count > (expected[file] ?? 0))
      .map(([file, count]) => `${file}: ${count} (allowed ${expected[file] ?? 0})`);
    expect(
      grown,
      'Read the part from context or style it with CSS instead (AGENTS.md, Conventions, Behaviour)',
    ).toEqual([]);
  });

  it('lowers the list when a check is removed', () => {
    const shrunk = Object.entries(toFix)
      .filter(([file, count]) => (found[file] ?? 0) < count)
      .map(([file, count]) => `${file}: ${found[file] ?? 0} (listed ${count})`);
    expect(shrunk, 'Lower or remove these entries in child-identity-exceptions.ts').toEqual([]);
  });
});
