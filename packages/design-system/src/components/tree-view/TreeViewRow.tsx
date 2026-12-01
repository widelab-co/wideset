import { RiArrowRightSLine } from '@remixicon/react';
import React from 'react';
import { cn } from 'src/lib/utils';

import { useTreeViewItemContext } from './TreeView.context';
import type { TreeViewRowProps } from './TreeView.types';
import { treeViewChevronVariants, treeViewRowVariants } from './TreeView.variants';

const TreeViewRow = React.forwardRef<HTMLDivElement, TreeViewRowProps>(
  ({ className, children, ...props }, ref) => {
    const { isBranch, expanded, selected, disabled, motion } = useTreeViewItemContext();

    return (
      <div
        ref={ref}
        data-slot="tree-view-row"
        data-disabled={disabled || undefined}
        className={cn(treeViewRowVariants({ selected, branch: isBranch, motion }), className)}
        {...props}
      >
        {isBranch ? (
          <RiArrowRightSLine
            aria-hidden="true"
            data-slot="tree-view-row-chevron"
            className={treeViewChevronVariants({ expanded, motion })}
          />
        ) : (
          // No chevron on a leaf: the space keeps its icon in line with a branch's.
          <span aria-hidden="true" className="size-ws-9 shrink-0" />
        )}
        {children}
      </div>
    );
  },
);

TreeViewRow.displayName = 'TreeViewRow';

export { TreeViewRow };
