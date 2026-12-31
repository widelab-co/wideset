'use strict';

const DATE_METHODS = new Set(['toLocaleDateString', 'toLocaleTimeString']);
const RANGE_METHODS = new Set(['formatRange', 'formatRangeToParts']);
const DATE_OPTIONS = [
  'dateStyle',
  'timeStyle',
  'weekday',
  'era',
  'year',
  'month',
  'day',
  'dayPeriod',
  'hour',
  'minute',
  'second',
  'fractionalSecondDigits',
  'timeZone',
  'timeZoneName',
];
const SEPT_LOCALE = /^en-(GB|AU|NZ|IE|ZA|IN)\b/;
const WRAPPERS = new Set([
  'ChainExpression',
  'TSAsExpression',
  'TSNonNullExpression',
  'TSSatisfiesExpression',
]);

const inner = (node) => {
  let current = node;
  while (current && WRAPPERS.has(current.type)) current = current.expression;
  return current;
};

const nameOf = ({ computed, key, property }) => {
  const name = key ?? property;
  if (name?.type === 'Identifier') return computed ? undefined : name.name;
  return name?.value;
};

const hasSpread = (node) => node.arguments.some(({ type }) => type === 'SpreadElement');

const isUndefined = (node) => node?.type === 'Identifier' && node.name === 'undefined';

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
      shortMonth:
        'Take the short month from `en-US`: `{{locale}}` writes September as "Sept" in Node and Chrome and "Sep" in Safari.',
      compactCurrency:
        'Set `minimumFractionDigits` too: with `maximumFractionDigits` alone Node 22 writes "$150.0K" where browsers write "$150K".',
    },
  },
  create(context) {
    const variableOf = (identifier) => {
      let scope = context.getScope();
      while (scope && !scope.set.has(identifier.name)) scope = scope.upper;
      return scope?.set.get(identifier.name);
    };

    const resolve = (node) => {
      const value = inner(node);
      if (value?.type !== 'Identifier') return value;
      const [definition] = variableOf(value)?.defs ?? [];
      const isConstant =
        definition?.type === 'Variable' &&
        definition.parent.kind === 'const' &&
        definition.node.init &&
        definition.node.id.type === 'Identifier';
      return isConstant ? inner(definition.node.init) : value;
    };

    const textOf = (node) => {
      const value = resolve(node);
      if (value?.type === 'TemplateLiteral' && value.expressions.length === 0) {
        return value.quasis[0].value.cooked;
      }
      return value?.value;
    };

    const isMissing = (node) => {
      const value = resolve(node);
      return (
        !value ||
        isUndefined(value) ||
        (value.type === 'ArrayExpression' && value.elements.length === 0)
      );
    };

    const isNamespace = (node) =>
      node.type === 'Identifier' &&
      variableOf(node)?.defs[0]?.node.type === 'ImportNamespaceSpecifier';

    const readOptions = (node, seen = new Set()) => {
      const options = resolve(node);
      if (!options || isUndefined(options)) return { values: new Map(), isOpen: false };
      if (options.type !== 'ObjectExpression' || seen.has(options)) {
        return { values: new Map(), isOpen: true };
      }
      seen.add(options);
      const values = new Map();
      let isOpen = false;
      for (const property of options.properties) {
        if (property.type === 'SpreadElement') {
          const spread = readOptions(property.argument, seen);
          spread.values.forEach((value, name) => values.set(name, value));
          isOpen ||= spread.isOpen;
        } else if (nameOf(property) === undefined) {
          isOpen = true;
        } else if (isUndefined(property.value)) {
          values.delete(nameOf(property));
        } else {
          values.set(nameOf(property), property.value);
        }
      }
      return { values, isOpen };
    };

    const checkDate = (node, locale, { values, isOpen }) => {
      const report = (messageId, data) => context.report({ node, messageId, data });
      if (!values.has('timeZone') && !isOpen) report('timeZone');
      if (values.has('dateStyle') && values.has('timeStyle')) report('dateAndTime');
      if (values.has('timeZoneName')) report('timeZoneName');
      const name = textOf(locale);
      const isShortMonth =
        textOf(values.get('month')) === 'short' || textOf(values.get('dateStyle')) === 'medium';
      if (isShortMonth && SEPT_LOCALE.test(name)) report('shortMonth', { locale: name });
    };

    const checkNumber = (node, { values, isOpen }) => {
      if (
        textOf(values.get('notation')) === 'compact' &&
        values.has('currency') &&
        values.has('maximumFractionDigits') &&
        textOf(values.get('maximumFractionDigits')) !== 0 &&
        !values.has('minimumFractionDigits') &&
        !isOpen
      ) {
        context.report({ node, messageId: 'compactCurrency' });
      }
    };

    const checkConstructor = (node) => {
      const callee = inner(node.callee);
      if (callee.type !== 'MemberExpression' || callee.object.name !== 'Intl') return;
      const name = nameOf(callee);
      if (!/^[A-Z]/.test(name)) return;
      const [locale, options] = node.arguments;
      if (isMissing(locale)) context.report({ node, messageId: 'locale' });
      if (name === 'DateTimeFormat') checkDate(node, locale, readOptions(options));
      if (name === 'NumberFormat') checkNumber(node, readOptions(options));
    };

    const checkMethod = (node) => {
      const callee = inner(node.callee);
      if (callee.type !== 'MemberExpression') return;
      const method = nameOf(callee);
      if (RANGE_METHODS.has(method) && !isNamespace(callee.object)) {
        context.report({ node, messageId: 'range', data: { method } });
      }
      if (method !== 'toLocaleString' && !DATE_METHODS.has(method)) return;
      const [locale, second] = node.arguments;
      const options = readOptions(second);
      if (isMissing(locale)) context.report({ node, messageId: 'locale' });
      const receiver = resolve(callee.object);
      const isDate =
        DATE_METHODS.has(method) ||
        (receiver?.type === 'NewExpression' && receiver.callee.name === 'Date') ||
        DATE_OPTIONS.some((name) => options.values.has(name));
      if (isDate) checkDate(node, locale, options);
      else checkNumber(node, options);
    };

    return {
      NewExpression(node) {
        if (!hasSpread(node)) checkConstructor(node);
      },
      CallExpression(node) {
        if (hasSpread(node)) return;
        checkConstructor(node);
        checkMethod(node);
      },
    };
  },
};
