import fs from 'fs';
import path from 'path';
import ts from 'typescript';

const CLASS_FILE = /\.variants\.ts$|motion\/recipes\.ts$/;
const CLASS_ATTRIBUTE = /^class$|className$/i;
const CLASS_VARIABLE = /class(?:es|name)?$|styles?$/i;
const CLASS_CALLS = new Set(['cn', 'cva', 'clsx', 'twMerge']);
const COMPARISONS = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
]);

const isTextLiteral = (node: ts.Node): node is ts.LiteralLikeNode =>
  ts.isStringLiteralLike(node) ||
  ts.isTemplateHead(node) ||
  ts.isTemplateMiddleOrTemplateTail(node);

const holdsClasses = (literal: ts.Node, file: string) => {
  for (let node = literal.parent; node; node = node.parent) {
    if (ts.isJsxAttribute(node)) return CLASS_ATTRIBUTE.test(node.name.getText());
    if (ts.isBinaryExpression(node) && COMPARISONS.has(node.operatorToken.kind)) return false;
    if (ts.isCallExpression(node) && CLASS_CALLS.has(node.expression.getText())) return true;
    if (ts.isVariableDeclaration(node) && CLASS_VARIABLE.test(node.name.getText())) return true;
  }
  return CLASS_FILE.test(file);
};

/** The classes `text` applies to elements, with the line of each. A prop value or an identifier is not one. */
export const appliedClasses = (file: string, text: string) => {
  const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  const classes = new Map<string, number>();

  const visit = (node: ts.Node) => {
    if (ts.isTypeNode(node) || ts.isImportDeclaration(node)) return;
    if (isTextLiteral(node) && holdsClasses(node, file)) {
      const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      for (const name of node.text.split(/\s+/).filter(Boolean)) {
        if (!classes.has(name)) classes.set(name, line);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return classes;
};

const isComponentSource = (file: string) =>
  /\.tsx?$/.test(file) &&
  !/\.(?:test|stories)\.tsx?$/.test(file) &&
  !/[\\/](?:examples|blocks|stories|app|__tests__|__snapshots__)[\\/]/.test(file);

/** Every class the shipped components apply, with the places that apply it as `file:line`. */
export const componentClassUsage = (root: string) => {
  const usage = new Map<string, string[]>();
  const files = fs
    .readdirSync(path.join(root, 'src'), { recursive: true, encoding: 'utf-8' })
    .map((file) => path.join('src', file))
    .filter(isComponentSource);
  for (const file of files) {
    for (const [name, line] of appliedClasses(
      file,
      fs.readFileSync(path.join(root, file), 'utf-8'),
    )) {
      usage.set(name, [...(usage.get(name) ?? []), `${file}:${line}`]);
    }
  }
  return usage;
};
