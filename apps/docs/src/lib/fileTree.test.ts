import { describe, expect, it } from 'vitest';

import { fileTree } from './fileTree';

const filesAt = (...paths: string[]) => paths.map((path) => ({ path }));

describe('fileTree', () => {
  it('joins a chain of single folders and stops where the paths part', () => {
    const { folders } = fileTree(
      filesAt('components/ui/wideset/icon/Icon.tsx', 'components/ui/wideset/button/Button.tsx'),
    );
    expect(folders.map((folder) => folder.name)).toEqual(['components/ui/wideset']);
    expect(folders[0].folders.map((folder) => folder.path)).toEqual([
      'components/ui/wideset/button',
      'components/ui/wideset/icon',
    ]);
  });

  it('keeps a folder that holds files next to its one subfolder', () => {
    const [lib] = fileTree(filesAt('lib/wideset/utils.ts', 'lib/wideset/motion/index.ts')).folders;
    expect(lib.name).toBe('lib/wideset');
    expect(lib.files.map((file) => file.path)).toEqual(['lib/wideset/utils.ts']);
    expect(lib.folders.map((folder) => folder.name)).toEqual(['motion']);
  });

  it('counts the files at every depth', () => {
    const [lib] = fileTree(filesAt('lib/a.ts', 'lib/x/b.ts', 'lib/x/y/c.ts')).folders;
    expect(lib.count).toBe(3);
    expect(lib.folders[0].count).toBe(2);
  });
});
