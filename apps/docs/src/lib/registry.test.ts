import { describe, expect, it, vi } from 'vitest';

import { entries, entryById } from './catalog';
import { componentMarkdown } from './markdown';
import { manualFiles, registryItemOf } from './registry';

/** The page's other sections: Markdown only Astro compiles, and a render of every playground. */
vi.mock('./guidance', () => ({ guidanceMarkdown: () => '' }));
vi.mock('./tokenUsage', () => ({ tokenUsage: () => ({ components: {} }) }));

describe('the registry item of a component page', () => {
  it.each(entries.map((entry) => [entry.id, entry] as const))(
    '%s installs its component by CLI and by hand',
    (_, entry) => {
      const item = registryItemOf(entry);
      const component = entry.sourceFiles[0].split('/').pop();
      const files = manualFiles(item).own.map((file) => file.path.split('/').pop());
      expect(files).toContain(component);
      expect(componentMarkdown(entry)).toContain(`npx wideset add ${item}\n`);
    },
  );

  it.each([
    ['checkbox-group', 'checkbox'],
    ['radio-button-group', 'radio-button'],
    ['icon-button', 'icon-button'],
  ])('%s is installed by the %s item', (page, item) => {
    expect(registryItemOf(entryById(page)!)).toBe(item);
  });

  it('refuses a component no item ships', () => {
    const page = { id: 'missing', sourceFiles: ['src/components/missing/Missing.tsx'] };
    expect(() => registryItemOf(page)).toThrow('No registry item ships');
  });
});
