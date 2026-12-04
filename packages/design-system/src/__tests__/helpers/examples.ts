import type { ComponentType } from 'react';

const modules = import.meta.glob<{ default: ComponentType }>(
  '../../components/*/examples/*/*.tsx',
  { eager: true },
);

/**
 * Every example file, the playground stages included, as `[path, component]` with the path from
 * `src/components/`. For checks that render all of them, such as a server render.
 */
export const exampleComponents = Object.entries(modules).map(
  ([path, module]) => [path.replace('../../components/', ''), module.default] as const,
);
