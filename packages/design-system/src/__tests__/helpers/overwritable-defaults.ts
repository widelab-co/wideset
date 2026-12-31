import ts from 'typescript';

const LEFT_ALONE =
  /^(ref|key|className|style|children|on[A-Z].*|data-.*|aria-(controls|current|describedby|disabled|expanded|invalid|orientation|selected)|inert|title)$/;

const unwrap = (node: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(node) ||
  ts.isAsExpression(node) ||
  ts.isSatisfiesExpression(node) ||
  ts.isNonNullExpression(node)
    ? unwrap(node.expression)
    : node;

const nameOf = (node: ts.Node) => node.getText().replace(/^['"]|['"]$/g, '');

type Consumer = { taken: Set<string> };

const NOTHING_TAKEN: Consumer = { taken: new Set() };

const literalNames = (node: ts.Node): string[] => {
  if (ts.isObjectLiteralExpression(node)) {
    return node.properties.flatMap((property) => (property.name ? [nameOf(property.name)] : []));
  }
  return node.getChildren().flatMap(literalNames);
};

/**
 * Lists the defaults in a component file that a consumer's explicit `undefined` erases: an
 * attribute, an object key or a spread of the component's own values, written before a spread of
 * props that is not wrapped in `omitUndefined`. State attributes, handlers and styling are left
 * alone.
 */
export const overwritableDefaults = (code: string, fileName = 'Component.tsx') => {
  const source = ts.createSourceFile(
    fileName,
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const scopes = new Map<ts.Node, Map<string, Consumer>>();
  const found: string[] = [];

  const scopeOf = (node: ts.Node): ts.Node =>
    ts.isFunctionLike(node) || ts.isSourceFile(node) ? node : scopeOf(node.parent);

  const declare = (node: ts.Node, name: string, consumer: Consumer) => {
    const scope = scopeOf(node);
    scopes.set(scope, (scopes.get(scope) ?? new Map()).set(name, consumer));
  };

  const lookUp = (node: ts.Node, name: string): Consumer | undefined => {
    const scope = scopeOf(node);
    const consumer = scopes.get(scope)?.get(name);
    return consumer || ts.isSourceFile(scope) ? consumer : lookUp(scope.parent, name);
  };

  const consumerOf = (node: ts.Expression): Consumer | undefined => {
    const value = unwrap(node);
    if (ts.isIdentifier(value)) return lookUp(value, value.text);
    if (ts.isPropertyAccessExpression(value)) {
      return consumerOf(value.expression) && NOTHING_TAKEN;
    }
    if (ts.isBinaryExpression(value)) {
      const isFallback = value.operatorToken.kind !== ts.SyntaxKind.AmpersandAmpersandToken;
      return consumerOf(value.right) ?? (isFallback ? consumerOf(value.left) : undefined);
    }
    if (ts.isConditionalExpression(value)) {
      return consumerOf(value.whenTrue) ?? consumerOf(value.whenFalse);
    }
    if (ts.isObjectLiteralExpression(value)) {
      return value.properties
        .filter(ts.isSpreadAssignment)
        .map((spread) => consumerOf(spread.expression))
        .find(Boolean);
    }
    return undefined;
  };

  const collect = (node: ts.Node) => {
    if (ts.isObjectBindingPattern(node)) {
      const names = node.elements
        .filter((element) => !element.dotDotDotToken)
        .map((element) => nameOf(element.propertyName ?? element.name));
      const { parent } = node;
      const origin =
        ts.isVariableDeclaration(parent) && parent.initializer && consumerOf(parent.initializer);
      const taken = new Set([...names, ...(origin ? origin.taken : [])]);
      for (const element of node.elements) {
        if (!ts.isIdentifier(element.name)) continue;
        declare(node, element.name.text, element.dotDotDotToken ? { taken } : NOTHING_TAKEN);
      }
    }
    if (ts.isParameter(node) && ts.isIdentifier(node.name)) {
      declare(node, node.name.text, NOTHING_TAKEN);
    }
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const consumer = consumerOf(node.initializer);
      if (consumer) declare(node, node.name.text, consumer);
    }
    ts.forEachChild(node, collect);
  };

  const check = (properties: readonly ts.Node[]) => {
    const written: { name: string; node: ts.Node }[] = [];
    for (const property of properties) {
      if (ts.isJsxSpreadAttribute(property) || ts.isSpreadAssignment(property)) {
        const consumer = consumerOf(property.expression);
        for (const { name, node } of consumer ? written : []) {
          if (LEFT_ALONE.test(name) || consumer?.taken.has(name)) continue;
          const { line } = source.getLineAndCharacterOfPosition(node.getStart());
          found.push(`${fileName}:${line + 1} ${name}`);
        }
        const value = unwrap(property.expression);
        const isOwnValue = ts.isIdentifier(value) && ts.isJsxSpreadAttribute(property);
        const names = isOwnValue ? [`...${value.text}`] : literalNames(value);
        written.push(...names.map((name) => ({ name, node: property })));
      } else if (
        ts.isJsxAttribute(property) ||
        ts.isPropertyAssignment(property) ||
        ts.isShorthandPropertyAssignment(property)
      ) {
        written.push({ name: nameOf(property.name), node: property });
      }
    }
  };

  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node) && nameOf(node.name) === 'style') return;
    if (ts.isJsxAttributes(node) || ts.isObjectLiteralExpression(node)) check(node.properties);
    ts.forEachChild(node, visit);
  };

  collect(source);
  visit(source);
  return [...new Set(found)];
};
