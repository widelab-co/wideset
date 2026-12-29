export type Folder<File> = {
  /** The whole path, unique in the tree. */
  path: string;
  /** What the row shows: the path from the folder above, `components/ui/wideset` for a chain. */
  name: string;
  /** Every file inside, at any depth. */
  count: number;
  folders: Folder<File>[];
  files: File[];
};

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

/**
 * Files as folders, sorted by name. A folder that holds nothing but one folder is joined with it,
 * so a tree does not open on `components` › `ui` › `wideset`.
 */
export const fileTree = <File extends { path: string }>(files: File[]): Folder<File> => {
  const folder = (path: string, name: string, inside: File[]): Folder<File> => {
    const own: File[] = [];
    const nested = new Map<string, File[]>();
    const start = path ? path.length + 1 : 0;
    for (const file of inside) {
      const [head, ...rest] = file.path.slice(start).split('/');
      if (rest.length === 0) own.push(file);
      else nested.set(head, [...(nested.get(head) ?? []), file]);
    }
    if (path && own.length === 0 && nested.size === 1) {
      const [head] = nested.keys();
      return folder(`${path}/${head}`, `${name}/${head}`, inside);
    }
    return {
      path,
      name,
      count: inside.length,
      folders: [...nested]
        .map(([head, held]) => folder(path ? `${path}/${head}` : head, head, held))
        .sort(byName),
      files: own.sort((a, b) => a.path.localeCompare(b.path)),
    };
  };
  return folder('', '', files);
};
