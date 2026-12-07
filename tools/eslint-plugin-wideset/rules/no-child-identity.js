'use strict';

const EQUALITY = new Set(['===', '!==', '==', '!=']);

const unwrap = (node) => {
  let current = node;
  while (current && (current.type === 'TSAsExpression' || current.type === 'TSNonNullExpression')) {
    current = current.expression;
  }
  return current;
};

const isTypeRead = (node) =>
  node.type === 'MemberExpression' &&
  (node.computed
    ? node.property.type === 'Literal' && node.property.value === 'type'
    : node.property.name === 'type');

const isHarmless = (node) => {
  const value = unwrap(node);
  if (value.type === 'Literal' || value.type === 'TemplateLiteral') return true;
  if (value.type === 'Identifier') return value.name === 'Fragment' || value.name === 'undefined';
  return (
    value.type === 'MemberExpression' &&
    !value.computed &&
    value.object.type === 'Identifier' &&
    value.object.name === 'React' &&
    value.property.name === 'Fragment'
  );
};

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Forbid recognising a child by its type or displayName: it fails silently in Server Components and in wrappers of the consumer.',
    },
    messages: {
      identity:
        'Do not recognise a child by {{what}}. Read the part from context or style it with CSS (AGENTS.md, Conventions, "Parts, not types").',
    },
    schema: [],
  },
  create(context) {
    const report = (node, what) => context.report({ node, messageId: 'identity', data: { what } });

    return {
      'MemberExpression[property.name="displayName"]'(node) {
        if (node.computed) return;
        const parent = node.parent;
        if (parent.type === 'AssignmentExpression' && parent.left === node) return;
        report(node, 'its displayName');
      },
      BinaryExpression(node) {
        if (!EQUALITY.has(node.operator)) return;
        const left = unwrap(node.left);
        const right = unwrap(node.right);
        if (isTypeRead(left) && !isHarmless(right)) report(left, 'its type');
        else if (isTypeRead(right) && !isHarmless(left)) report(right, 'its type');
      },
      SwitchStatement(node) {
        const discriminant = unwrap(node.discriminant);
        if (!isTypeRead(discriminant)) return;
        if (node.cases.some((option) => option.test && !isHarmless(option.test))) {
          report(discriminant, 'its type');
        }
      },
    };
  },
};
