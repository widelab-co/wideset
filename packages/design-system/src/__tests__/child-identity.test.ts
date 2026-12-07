import { relative, resolve } from 'node:path';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

import { allowed, toFix } from './server-components/child-identity-exceptions';

const ROOT = resolve(__dirname, '../..');
const SRC = resolve(ROOT, 'src');
const SKIP = /\.(test|stories)\.tsx?$|\/examples\/|\/__snapshots__\//;

const config = ts.getParsedCommandLineOfConfigFile(
  resolve(ROOT, 'tsconfig.json'),
  {},
  { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
);
if (!config) throw new Error('tsconfig.json could not be read');
const files = config.fileNames.filter(
  (file) => file.startsWith(resolve(SRC, 'components')) && !SKIP.test(file),
);
const program = ts.createProgram(files, config.options);
const checker = program.getTypeChecker();

const EQUALITY = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
]);

const mayBeElement = (node: ts.Node) => {
  const type = checker.getTypeAtLocation(node);
  if (type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) return true;
  return (type.isUnion() ? type.types : [type]).some(
    (member) =>
      checker.getPropertyOfType(member, 'props') && checker.getPropertyOfType(member, 'key'),
  );
};

const outermost = (node: ts.Node) => {
  let current = node;
  while (ts.isParenthesizedExpression(current.parent)) current = current.parent;
  return current;
};

const unwrap = (node: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(node) ? unwrap(node.expression) : node;

const isHarmless = (operand: ts.Expression) => {
  const other = unwrap(operand);
  return (
    ts.isStringLiteralLike(other) ||
    ts.isNumericLiteral(other) ||
    ts.isTemplateExpression(other) ||
    /^(React\.)?Fragment$/.test(other.getText())
  );
};

const comparedHarmlessly = (node: ts.Node) => {
  const read = outermost(node);
  const parent = read.parent;
  if (!ts.isBinaryExpression(parent) || !EQUALITY.has(parent.operatorToken.kind)) return false;
  return isHarmless(parent.left === read ? parent.right : parent.left);
};

const isAssigned = (node: ts.Node) =>
  ts.isBinaryExpression(node.parent) &&
  node.parent.left === node &&
  node.parent.operatorToken.kind === ts.SyntaxKind.EqualsToken;

const nameOf = (node: ts.BindingElement) => {
  const name = node.propertyName ?? node.name;
  return ts.isStringLiteralLike(name) ? name.text : name.getText();
};

const boundFrom = (pattern: ts.ObjectBindingPattern) => {
  const owner = pattern.parent;
  if (ts.isVariableDeclaration(owner)) return owner.initializer;
  if (ts.isParameter(owner)) return owner;
  return undefined;
};

function countReads(file: ts.SourceFile) {
  let count = 0;
  const visit = (node: ts.Node) => {
    if (
      ts.isPropertyAccessExpression(node) &&
      node.name.text === 'displayName' &&
      !isAssigned(node)
    )
      count += 1;

    const typeRead =
      (ts.isPropertyAccessExpression(node) && node.name.text === 'type') ||
      (ts.isElementAccessExpression(node) &&
        ts.isStringLiteralLike(node.argumentExpression) &&
        node.argumentExpression.text === 'type');
    if (typeRead && !isAssigned(node) && !comparedHarmlessly(node) && mayBeElement(node.expression))
      count += 1;

    if (
      ts.isBindingElement(node) &&
      ts.isObjectBindingPattern(node.parent) &&
      nameOf(node) === 'type'
    ) {
      const bound = boundFrom(node.parent);
      if (bound && mayBeElement(bound)) count += 1;
    }

    ts.forEachChild(node, visit);
  };
  visit(file);
  return count;
}

const found = Object.fromEntries(
  files
    .map((file) => [relative(SRC, file), countReads(program.getSourceFile(file)!)] as const)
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
      'Read the part from context or style it with CSS instead (AGENTS.md, Conventions, "Parts, not types")',
    ).toEqual([]);
  });

  it('lowers the list when a check is removed', () => {
    const shrunk = Object.entries(toFix)
      .filter(([file, count]) => (found[file] ?? 0) < count)
      .map(([file, count]) => `${file}: ${found[file] ?? 0} (listed ${count})`);
    expect(shrunk, 'Lower or remove these entries in child-identity-exceptions.ts').toEqual([]);
  });
});
