import ts from 'typescript';

const GUARDED = new Set([
  'aria-hidden',
  'aria-label',
  'aria-labelledby',
  'collisionPadding',
  'icon',
  'placeholder',
  'position',
  'preset',
  'role',
  'scope',
  'side',
  'sideOffset',
  'size',
  'tabIndex',
  'type',
  'variant',
]);

const unwrap = (node: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(node) || ts.isAsExpression(node) ? unwrap(node.expression) : node;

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
 * Lists the defaults in a component file that a consumer's explicit `undefined` erases: a guarded
 * attribute (or object key) written before a spread of props that is not wrapped in
 * `omitUndefined`.
 */
export const overwritableDefaults = (code: string, fileName = 'Component.tsx') => {
  const source = ts.createSourceFile(
    fileName,
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const consumers = new Map<string, Consumer>();
  const found: string[] = [];

  const consumerOf = (node: ts.Expression): Consumer | undefined => {
    const value = unwrap(node);
    if (ts.isIdentifier(value)) return consumers.get(value.text);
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
        consumers.set(element.name.text, element.dotDotDotToken ? { taken } : NOTHING_TAKEN);
      }
    }
    if (ts.isParameter(node) && ts.isIdentifier(node.name)) {
      consumers.set(node.name.text, NOTHING_TAKEN);
    }
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const consumer = consumerOf(node.initializer);
      if (consumer) consumers.set(node.name.text, consumer);
    }
    ts.forEachChild(node, collect);
  };

  const check = (properties: readonly ts.Node[]) => {
    const written: { name: string; node: ts.Node }[] = [];
    for (const property of properties) {
      if (ts.isJsxSpreadAttribute(property) || ts.isSpreadAssignment(property)) {
        const consumer = consumerOf(property.expression);
        if (!consumer) {
          const names = literalNames(property.expression);
          written.push(...names.map((name) => ({ name, node: property })));
          continue;
        }
        for (const { name, node } of written) {
          if (!GUARDED.has(name) || consumer.taken.has(name)) continue;
          const { line } = source.getLineAndCharacterOfPosition(node.getStart());
          found.push(`${fileName}:${line + 1} ${name}`);
        }
      } else if (ts.isJsxAttribute(property) || ts.isPropertyAssignment(property)) {
        written.push({ name: nameOf(property.name), node: property });
      }
    }
  };

  const visit = (node: ts.Node) => {
    if (ts.isJsxAttributes(node) || ts.isObjectLiteralExpression(node)) check(node.properties);
    ts.forEachChild(node, visit);
  };

  collect(source);
  visit(source);
  return [...new Set(found)];
};
