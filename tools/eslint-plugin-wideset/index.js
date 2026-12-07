'use strict';

const DIRECTIVE =
  /^\s*(?:\/\s*<reference\b|@vitest-environment\b|eslint-disable|eslint-enable|eslint\s|globals?\s|@ts-(?:expect-error|ignore|nocheck|check)\b|prettier-ignore|@vite-ignore|[#@]__PURE__|TODO\(custom\):)/;

const KEEP = /^ Keep: \S/;
const KEEP_FORBIDDEN = /\b(?:Figma|was|now)\b|\b(?:Gap|Size)\//i;
const MAX_LINE = 100;

const EXPORT = new Set(['ExportNamedDeclaration', 'ExportDefaultDeclaration']);

const TYPE_MEMBER = new Set([
  'TSPropertySignature',
  'TSMethodSignature',
  'TSIndexSignature',
  'TSCallSignatureDeclaration',
  'TSConstructSignatureDeclaration',
  'TSEnumMember',
]);

function exportedNames(program) {
  const names = new Set();
  for (const statement of program.body) {
    if (statement.type === 'ExportNamedDeclaration' && !statement.source) {
      for (const specifier of statement.specifiers) names.add(specifier.local.name);
    }
    if (
      statement.type === 'ExportDefaultDeclaration' &&
      statement.declaration.type === 'Identifier'
    ) {
      names.add(statement.declaration.name);
    }
  }
  return names;
}

function declaredNames(node) {
  if (node.type === 'VariableDeclaration') {
    return node.declarations.map((declarator) => declarator.id.name).filter(Boolean);
  }
  return node.id && node.id.name ? [node.id.name] : [];
}

function documentedNode(sourceCode, comment) {
  const next = sourceCode.getTokenAfter(comment, { includeComments: true });
  if (!next || next.type === 'Block' || next.type === 'Line') return null;
  let node = sourceCode.getNodeByRangeIndex(next.range[0]);
  while (node?.parent && node.parent.type !== 'Program' && node.parent.range[0] === node.range[0]) {
    node = node.parent;
  }
  return node;
}

function isExported(node, exported) {
  if (EXPORT.has(node.type)) return true;
  return node.parent?.type === 'Program' && declaredNames(node).some((name) => exported.has(name));
}

function isExportedTypeMember(node, exported) {
  if (!TYPE_MEMBER.has(node.type)) return false;
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (isExported(parent, exported)) return true;
    if (!parent.type.startsWith('TS')) return false;
  }
  return false;
}

function isAllowedJsDoc(sourceCode, comment, options, exported) {
  if (comment.type !== 'Block' || !comment.value.startsWith('*')) return false;
  if (options.anyJsDoc) return true;
  if (options.fileDoc && !sourceCode.getTokenBefore(comment, { includeComments: true }))
    return true;
  const node = documentedNode(sourceCode, comment);
  return Boolean(node && (isExported(node, exported) || isExportedTypeMember(node, exported)));
}

function isComment(token) {
  return token?.type === 'Line' || token?.type === 'Block';
}

function keepProblem(sourceCode, comment) {
  const before = sourceCode.getTokenBefore(comment, { includeComments: true });
  let after = sourceCode.getTokenAfter(comment, { includeComments: true });
  if (before?.value === '{' && after?.value === '}') {
    after = sourceCode.getTokenAfter(after, { includeComments: true });
    while (after?.type === 'JSXText' && !after.value.trim()) {
      after = sourceCode.getTokenAfter(after, { includeComments: true });
    }
  }
  const { start, end } = comment.loc;
  if (start.line !== end.line || sourceCode.lines[end.line - 1].length > MAX_LINE)
    return 'keepLine';
  if (isComment(before) && before.loc.end.line === start.line - 1) return 'keepLine';
  if (isComment(after) && after.loc.start.line === end.line + 1) return 'keepLine';
  if (!after || isComment(after) || after.loc.start.line !== end.line + 1) return 'keepAbove';
  if (KEEP_FORBIDDEN.test(comment.value)) return 'keepHistory';
  return null;
}

function removalRange(sourceCode, comment) {
  let [start, end] = comment.range;
  const before = sourceCode.getTokenBefore(comment, { includeComments: true });
  const after = sourceCode.getTokenAfter(comment, { includeComments: true });
  if (before?.value === '{' && after?.value === '}') {
    const container = sourceCode.getNodeByRangeIndex(before.range[0]);
    if (container?.type === 'JSXExpressionContainer') [start, end] = container.range;
  }
  const text = sourceCode.text;
  const lineStart = text.lastIndexOf('\n', start - 1) + 1;
  const lineEnd = text.indexOf('\n', end);
  const aloneOnLine =
    /^\s*$/.test(text.slice(lineStart, start)) &&
    /^\s*$/.test(text.slice(end, lineEnd === -1 ? text.length : lineEnd));
  if (aloneOnLine) return [lineStart, lineEnd === -1 ? text.length : lineEnd + 1];
  while (start > lineStart && /[ \t]/.test(text[start - 1])) start -= 1;
  return [start, end];
}

const noComments = {
  meta: {
    type: 'suggestion',
    hasSuggestions: true,
    docs: {
      description:
        'Disallow comments, except tool directives, JSDoc on an export or on a member of an exported type, and a one-line `Keep:` above the code it protects.',
    },
    schema: [
      {
        type: 'object',
        properties: { anyJsDoc: { type: 'boolean' }, fileDoc: { type: 'boolean' } },
        additionalProperties: false,
      },
    ],
    messages: {
      comment:
        'No comments in code (AGENTS.md › Comments). Say it with names, structure or a test name, or put the reason in the commit message or the PR. Allowed: JSDoc on an export or a member of an exported type, and a one-line `// Keep:` saying what outside this repository breaks without the line below.',
      keepLine: '`Keep:` is one line of at most 100 columns, not part of a comment block.',
      keepAbove: '`Keep:` stands directly above the code it protects.',
      keepHistory:
        '`Keep:` says what breaks outside this repository, not where a value came from or what changed (Figma, Gap/, Size/, was, now).',
      remove: 'Remove the comment.',
    },
  },
  create(context) {
    const options = { anyJsDoc: false, fileDoc: false, ...context.options[0] };
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    return {
      Program(program) {
        const exported = exportedNames(program);
        for (const comment of sourceCode.getAllComments()) {
          if (comment.type === 'Shebang' || DIRECTIVE.test(comment.value)) continue;
          if (isAllowedJsDoc(sourceCode, comment, options, exported)) continue;
          const keep = KEEP.test(comment.value) ? keepProblem(sourceCode, comment) : 'comment';
          if (!keep) continue;
          context.report({
            loc: comment.loc,
            messageId: keep,
            suggest: [
              {
                messageId: 'remove',
                fix: (fixer) => fixer.removeRange(removalRange(sourceCode, comment)),
              },
            ],
          });
        }
      },
    };
  },
};

module.exports = {
  rules: {
    'no-child-identity': require('./rules/no-child-identity'),
    'no-comments': noComments,
  },
};
