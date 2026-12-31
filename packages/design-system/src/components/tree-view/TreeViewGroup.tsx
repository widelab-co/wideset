import { useContext } from 'react';
import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { TreeViewLevelContext, useTreeViewItemContext } from './TreeView.context';
import type { TreeViewGroupProps } from './TreeView.types';
import { treeViewGroupVariants } from './TreeView.variants';

const TreeViewGroup = ({ ref, className, children, ...props }: TreeViewGroupProps) => {
  const level = useContext(TreeViewLevelContext);
  const { isBranch, expanded } = useTreeViewItemContext();
  if (!isBranch) throw new Error('TreeView.Group must be used within a <TreeView.Branch>');

  if (!expanded) return null;

  return (
    <TreeViewLevelContext value={level + 1}>
      <ul
        ref={ref}
        role="group"
        data-slot="tree-view-group"
        className={cn(treeViewGroupVariants(), className)}
        {...omitUndefined(props)}
      >
        {children}
      </ul>
    </TreeViewLevelContext>
  );
};

TreeViewGroup.displayName = 'TreeViewGroup';

export { TreeViewGroup };
