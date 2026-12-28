/**
 * Files whose classes stay out of `styles.css`, relative to `src/styles/`. In the package they would
 * clash with the consumer's own classes. Blocks get their utilities in the registry; Storybook and
 * the docs site compile the classes they use.
 */
export const NON_COMPONENT_SOURCES = [
  '../blocks',
  '../**/examples',
  '../**/*.stories.tsx',
  '../**/*.test.ts',
  '../**/*.test.tsx',
  '../**/__snapshots__',
  '../**/*.figma-spec.json',
  '../**/*.mdx',
  '../stories',
  '../__tests__',
  '../app',
  '../main.tsx',
  '../App.tsx',
];

/**
 * Words in component code that Tailwind reads as classes but no component applies: props
 * (`container`), HTML tags (`table`), prose in JSDoc (`ring`). Remove a name once a component
 * applies it as a class.
 */
export const UNUSED_CLASSES = [
  'container',
  'drop-shadow',
  'filter',
  'inline',
  'list-item',
  'outline',
  'ring',
  'rounded',
  'running',
  'shadow',
  'static',
  'table',
  'table-cell',
  'table-row',
  'visible',
  'w-[20rem]',
];

/** Tailwind directives that limit `styles.css` to the classes components apply. */
export const componentSources = [
  ...NON_COMPONENT_SOURCES.map((glob) => `@source not '${glob}';`),
  `@source not inline('${UNUSED_CLASSES.join(' ')}');`,
  '',
].join('\n');
