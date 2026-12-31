import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

import { TreeViewItemContext } from './TreeView.context';
import { useTreeViewNode } from './TreeView.hooks';
import type { TreeViewItemProps } from './TreeView.types';
import { treeViewItemVariants } from './TreeView.variants';

const TreeViewItem = ({
  ref,
  value,
  disabled = false,
  className,
  children,
  ...props
}: TreeViewItemProps) => {
  const { context, nodeProps, composedRef } = useTreeViewNode({
    value,
    disabled,
    isBranch: false,
    ref,
  });

  return (
    <TreeViewItemContext value={context}>
      <li
        {...nodeProps}
        data-slot="tree-view-item"
        className={cn(treeViewItemVariants(), className)}
        {...omitUndefined(props)}
        ref={composedRef}
      >
        {children}
      </li>
    </TreeViewItemContext>
  );
};

TreeViewItem.displayName = 'TreeViewItem';

export { TreeViewItem };
