import fs from 'fs';
import path from 'path';
import ts from 'typescript';

const CLASS_NAME = /class(?:es|names?)?$/i;
const CLASS_LIST_CALL = /^(?:cn|clsx|twMerge)$/;
const VARIANT_CHOICES = new Set(['defaultVariants', 'compoundVariants']);
const PROSE = /(?:^|\s)[A-Z]/;
const COMPARISONS = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
]);

const isTextLiteral = (node: ts.Node): node is ts.LiteralLikeNode =>
  ts.isStringLiteralLike(node) ||
  ts.isTemplateHead(node) ||
  ts.isTemplateMiddleOrTemplateTail(node);

const isDefaultValue = (node: ts.Node): node is ts.BindingElement | ts.ParameterDeclaration =>
  ts.isBindingElement(node) || ts.isParameter(node);

const nameOf = (node: ts.Node & { name: ts.Node }) => node.name.getText();

const isClassList = (node: ts.Node) =>
  ts.isCallExpression(node) && CLASS_LIST_CALL.test(node.expression.getText());

const passesValueOn = (node: ts.Node) =>
  ts.isBinaryExpression(node) ||
  ts.isConditionalExpression(node) ||
  ts.isArrayLiteralExpression(node) ||
  ts.isParenthesizedExpression(node);

const isKeyOfClassList = (key: ts.Node) => {
  if (!ts.isPropertyAssignment(key.parent) || key.parent.name !== key) return false;
  let receiver = key.parent.parent.parent;
  while (passesValueOn(receiver)) receiver = receiver.parent;
  return isClassList(receiver);
};

const mayHoldClasses = (literal: ts.LiteralLikeNode) => {
  if (ts.isPropertyAssignment(literal.parent) && literal.parent.name === literal) return false;
  if (ts.isCaseClause(literal.parent)) return false;
  for (let node: ts.Node = literal.parent; !ts.isSourceFile(node); node = node.parent) {
    if (ts.isBinaryExpression(node) && COMPARISONS.has(node.operatorToken.kind)) return false;
    if (isClassList(node)) return true;
    if (ts.isJsxAttribute(node) || isDefaultValue(node)) return CLASS_NAME.test(nameOf(node));
    if (ts.isPropertyAssignment(node)) {
      if (CLASS_NAME.test(nameOf(node))) return true;
      if (VARIANT_CHOICES.has(nameOf(node))) return false;
    }
  }
  return !PROSE.test(literal.text);
};

/**
 * The classes `text` may apply, with the line of each: every word of a string, except where a string
 * is known not to hold classes (another prop, a comparison, a type, prose).
 */
export const appliedClasses = (file: string, text: string) => {
  const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  const classes = new Map<string, number>();

  const visit = (node: ts.Node) => {
    if (ts.isTypeNode(node) || ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    const isKey = (ts.isIdentifier(node) || ts.isStringLiteral(node)) && isKeyOfClassList(node);
    if (isKey || (isTextLiteral(node) && mayHoldClasses(node))) {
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
  !/[\\/](?:examples|blocks|stories|app|styles|__tests__|__snapshots__)[\\/]/.test(file);

/** Every class the shipped components may apply, with the places that apply it as `file:line`. */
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
