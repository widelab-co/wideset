import React from 'react';
import { cn } from 'src/lib/utils';

import { TreeViewItemContext } from './TreeView.context';
import { useTreeViewNode } from './TreeView.hooks';
import type { TreeViewItemProps } from './TreeView.types';
import { treeViewItemVariants } from './TreeView.variants';
import { TreeViewRow } from './TreeViewRow';

const TreeViewItem = React.forwardRef<HTMLLIElement, TreeViewItemProps>(
  ({ value, disabled = false, className, children, ...props }, ref) => {
    const { context, nodeProps, composedRef } = useTreeViewNode({
      value,
      disabled,
      isBranch: false,
      ref,
    });

    return (
      <TreeViewItemContext.Provider value={context}>
        <li
          {...nodeProps}
          data-slot="tree-view-item"
          className={cn(treeViewItemVariants(), className)}
          // Clicks, keys and focus are handled once, on the tree (TreeView.tsx).
          {...props}
          ref={composedRef}
        >
          <TreeViewRow>{children}</TreeViewRow>
        </li>
      </TreeViewItemContext.Provider>
    );
  },
);

TreeViewItem.displayName = 'TreeViewItem';

export { TreeViewItem };
