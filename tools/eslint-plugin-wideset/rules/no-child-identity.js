'use strict';

const ANY_OR_UNKNOWN = 1 | 2;
const EQUALITY = new Set(['===', '!==', '==', '!=']);
const WRAPPERS = new Set(['ChainExpression', 'TSAsExpression', 'TSNonNullExpression']);

const outermost = (node) => {
  let current = node;
  while (WRAPPERS.has(current.parent.type)) current = current.parent;
  return current;
};

const inner = (node) => {
  let current = node;
  while (WRAPPERS.has(current.type)) current = current.expression;
  return current;
};

const keyIs = (node, name) =>
  node.computed
    ? node.property.type === 'Literal' && node.property.value === name
    : node.property.type === 'Identifier' && node.property.name === name;

const isHarmless = (node) => {
  const value = inner(node);
  if (value.type === 'Literal' || value.type === 'TemplateLiteral') return true;
  if (value.type === 'Identifier') return value.name === 'Fragment';
  return (
    value.type === 'MemberExpression' &&
    !value.computed &&
    value.object.type === 'Identifier' &&
    value.object.name === 'React' &&
    value.property.name === 'Fragment'
  );
};

const isAssigned = (node) =>
  node.parent.type === 'AssignmentExpression' && node.parent.left === node;

const comparedHarmlessly = (read) => {
  let node = outermost(read);
  if (node.parent.type === 'UnaryExpression' && node.parent.operator === 'typeof') {
    node = node.parent;
  }
  const { parent } = node;
  if (parent.type === 'BinaryExpression' && EQUALITY.has(parent.operator)) {
    return isHarmless(parent.left === node ? parent.right : parent.left);
  }
  if (parent.type === 'SwitchStatement' && parent.discriminant === node) {
    return parent.cases.every((option) => !option.test || isHarmless(option.test));
  }
  return false;
};

const propertyName = (property) => {
  if (property.computed) return property.key.type === 'Literal' ? property.key.value : undefined;
  return property.key.type === 'Identifier' ? property.key.name : property.key.value;
};

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description:
        "Forbid recognising a child by its type or displayName: it fails silently in Server Components and in the consumer's own wrappers.",
    },
    messages: {
      identity:
        'Do not recognise a child by {{what}}. Read the part from context or style it with CSS (AGENTS.md, Conventions, "Parts, not types").',
    },
    schema: [],
  },
  create(context) {
    const services = (context.sourceCode ?? context.getSourceCode()).parserServices;
    if (!services?.program) {
      throw new Error('wideset/no-child-identity needs type information (parserOptions.project).');
    }
    const checker = services.program.getTypeChecker();

    const mayBeElement = (tsNode) => {
      const type = checker.getTypeAtLocation(tsNode);
      if (type.flags & ANY_OR_UNKNOWN) return true;
      return (type.isUnion() ? type.types : [type]).some(
        (member) =>
          checker.getPropertyOfType(member, 'props') && checker.getPropertyOfType(member, 'key'),
      );
    };
    const elementAt = (node) => mayBeElement(services.esTreeNodeToTSNodeMap.get(node));
    const report = (node, what) => context.report({ node, messageId: 'identity', data: { what } });

    return {
      MemberExpression(node) {
        if (isAssigned(node)) return;
        if (keyIs(node, 'displayName')) return report(node, 'its displayName');
        if (keyIs(node, 'type') && !comparedHarmlessly(node) && elementAt(node.object)) {
          report(node, 'its type');
        }
      },
      'ObjectPattern > Property'(node) {
        if (propertyName(node) !== 'type') return;
        let pattern = node.parent;
        if (pattern.parent.type === 'AssignmentPattern' && pattern.parent.left === pattern) {
          pattern = pattern.parent;
        }
        const owner = pattern.parent;
        const source =
          owner.type === 'VariableDeclarator' && owner.id === pattern
            ? owner.init
            : owner.params?.includes(pattern)
              ? pattern
              : undefined;
        if (source && elementAt(source)) report(node, 'its type');
      },
    };
  },
};
