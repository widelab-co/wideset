'use strict';

const LOCALE_METHODS = new Set(['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString']);
const RANGE_METHODS = new Set(['formatRange', 'formatRangeToParts']);

const keysOf = (node) =>
  new Set(
    node.properties.map((property) => property.key?.name ?? property.key?.value).filter(Boolean),
  );

const isShortMonth = (options) =>
  options.properties.some(
    ({ key, value }) =>
      (key?.name === 'month' && value.value === 'short') ||
      (key?.name === 'dateStyle' && value.value === 'medium'),
  );

const isMissing = (node) =>
  !node || (node.type === 'Identifier' && node.name === 'undefined') || isEmptyList(node);
const isEmptyList = (node) => node.type === 'ArrayExpression' && node.elements.length === 0;

module.exports = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Text formatted with Intl reads the same on the server and in every browser: locale and time zone are named, and nothing is left for the engine to choose.',
    },
    schema: [],
    messages: {
      locale:
        'Name the locale: without one the server formats in its own and the browser in the reader’s, and hydration fails.',
      timeZone:
        'Name the `timeZone`: without one the server formats in its own zone and the browser in the reader’s, and hydration fails.',
      dateAndTime:
        'Format the date and the time apart and join them (`${date}, ${time}`): Safari joins `dateStyle` and `timeStyle` with "at", Node and Chrome with a comma.',
      timeZoneName:
        'Write the zone’s name yourself: `timeZoneName` reads "GMT" in Node and "GMT+0" in Chrome.',
      range:
        'Format both ends and join them (`${from} – ${to}`): `{{method}}` puts different spaces around the dash in Node and in browsers.',
      britishMonth:
        'Take the short month from `en-US`: `en-GB` writes September as "Sept" in Node and Chrome and "Sep" in Safari.',
      compactCurrency:
        'Set `minimumFractionDigits`: without it some Node versions write "$150.0K" where browsers write "$150K".',
    },
  },
  create(context) {
    const constants = new Map();
    const textOf = (node) => (node?.type === 'Identifier' ? constants.get(node.name) : node?.value);

    const checkOptions = (constructorName, node, locale, options) => {
      if (options && options.type !== 'ObjectExpression') return;
      const keys = options ? keysOf(options) : new Set();
      const isOpen = options?.properties.some((property) => property.type === 'SpreadElement');
      if (constructorName === 'DateTimeFormat') {
        if (!keys.has('timeZone') && !isOpen) {
          context.report({ node: options ?? node, messageId: 'timeZone' });
        }
        if (keys.has('dateStyle') && keys.has('timeStyle')) {
          context.report({ node: options, messageId: 'dateAndTime' });
        }
        if (options && textOf(locale) === 'en-GB' && isShortMonth(options)) {
          context.report({ node: options, messageId: 'britishMonth' });
        }
        if (keys.has('timeZoneName')) context.report({ node: options, messageId: 'timeZoneName' });
      }
      if (
        constructorName === 'NumberFormat' &&
        keys.has('notation') &&
        keys.has('currency') &&
        !keys.has('minimumFractionDigits') &&
        !isOpen
      ) {
        context.report({ node: options, messageId: 'compactCurrency' });
      }
    };

    const checkConstructor = (node) => {
      const { callee } = node;
      if (callee.type !== 'MemberExpression' || callee.object.name !== 'Intl') return;
      const [locale, options] = node.arguments;
      if (isMissing(locale)) context.report({ node, messageId: 'locale' });
      checkOptions(callee.property.name, node, locale, options);
    };

    return {
      VariableDeclarator({ id, init }) {
        if (id.type === 'Identifier' && typeof init?.value === 'string') {
          constants.set(id.name, init.value);
        }
      },
      NewExpression: checkConstructor,
      CallExpression(node) {
        checkConstructor(node);
        if (node.callee.type !== 'MemberExpression') return;
        const method = node.callee.property.name;
        if (RANGE_METHODS.has(method)) {
          context.report({ node, messageId: 'range', data: { method } });
        }
        if (!LOCALE_METHODS.has(method)) return;
        const [locale, options] = node.arguments;
        if (isMissing(locale)) context.report({ node, messageId: 'locale' });
        if (method !== 'toLocaleString') checkOptions('DateTimeFormat', node, locale, options);
      },
    };
  },
};
