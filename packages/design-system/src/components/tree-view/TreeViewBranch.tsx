import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { TreeViewItemContext } from './TreeView.context';
import { useTreeViewNode } from './TreeView.hooks';
import type { TreeViewBranchProps } from './TreeView.types';
import { treeViewItemVariants } from './TreeView.variants';

const TreeViewBranch = ({
  ref,
  value,
  disabled = false,
  className,
  children,
  ...props
}: TreeViewBranchProps) => {
  const { context, nodeProps, composedRef } = useTreeViewNode({
    value,
    disabled,
    isBranch: true,
    ref,
  });

  return (
    <TreeViewItemContext value={context}>
      <li
        {...nodeProps}
        data-slot="tree-view-branch"
        className={cn(treeViewItemVariants(), className)}
        {...omitUndefined(props)}
        ref={composedRef}
      >
        {children}
      </li>
    </TreeViewItemContext>
  );
};

TreeViewBranch.displayName = 'TreeViewBranch';

export { TreeViewBranch };
