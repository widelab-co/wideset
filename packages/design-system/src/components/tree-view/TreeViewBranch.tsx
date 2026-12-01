import React from 'react';
import { cn } from 'src/lib/utils';

import { TreeViewItemContext } from './TreeView.context';
import { useTreeViewNode } from './TreeView.hooks';
import type { TreeViewBranchProps } from './TreeView.types';
import { treeViewItemVariants } from './TreeView.variants';

const TreeViewBranch = React.forwardRef<HTMLLIElement, TreeViewBranchProps>(
  ({ value, disabled = false, className, children, ...props }, ref) => {
    const { context, nodeProps, composedRef } = useTreeViewNode({
      value,
      disabled,
      isBranch: true,
      ref,
    });

    return (
      <TreeViewItemContext.Provider value={context}>
        <li
          {...nodeProps}
          data-slot="tree-view-branch"
          className={cn(treeViewItemVariants(), className)}
          // Clicks, keys and focus are handled once, on the tree (TreeView.tsx).
          {...props}
          ref={composedRef}
        >
          {children}
        </li>
      </TreeViewItemContext.Provider>
    );
  },
);

TreeViewBranch.displayName = 'TreeViewBranch';

export { TreeViewBranch };
