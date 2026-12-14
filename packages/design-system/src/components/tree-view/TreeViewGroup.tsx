import React, { useContext } from 'react';
import { cn } from 'src/lib/utils';

import { TreeViewLevelContext, useTreeViewItemContext } from './TreeView.context';
import type { TreeViewGroupProps } from './TreeView.types';
import { treeViewGroupVariants } from './TreeView.variants';

const TreeViewGroup = React.forwardRef<HTMLUListElement, TreeViewGroupProps>(
  ({ className, children, ...props }, ref) => {
    const level = useContext(TreeViewLevelContext);
    const { isBranch, expanded } = useTreeViewItemContext();
    if (!isBranch) throw new Error('TreeView.Group must be used within a <TreeView.Branch>');

    if (!expanded) return null;

    return (
      <TreeViewLevelContext.Provider value={level + 1}>
        <ul
          ref={ref}
          role="group"
          data-slot="tree-view-group"
          className={cn(treeViewGroupVariants(), className)}
          {...props}
        >
          {children}
        </ul>
      </TreeViewLevelContext.Provider>
    );
  },
);

TreeViewGroup.displayName = 'TreeViewGroup';

export { TreeViewGroup };
