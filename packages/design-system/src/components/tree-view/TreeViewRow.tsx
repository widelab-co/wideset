import { RiArrowRightSLine } from '@remixicon/react';
import React from 'react';
import { cn } from 'src/lib/utils';

import { TreeViewRowContext, useTreeViewItemContext } from './TreeView.context';
import type { TreeViewRowProps } from './TreeView.types';
import { treeViewChevronVariants, treeViewRowVariants } from './TreeView.variants';

const ChevronSpacer = () => <span aria-hidden="true" className="size-ws-9 shrink-0" />;

const TreeViewRow = React.forwardRef<HTMLDivElement, TreeViewRowProps>(
  ({ className, children, ...props }, ref) => {
    const { isBranch, expanded, selected, disabled, motion } = useTreeViewItemContext();

    return (
      <TreeViewRowContext.Provider value={true}>
        <div
          ref={ref}
          data-slot="tree-view-row"
          data-disabled={disabled || undefined}
          className={cn(treeViewRowVariants({ selected, branch: isBranch, motion }), className)}
          {...props}
          data-tree-view-row=""
        >
          {isBranch ? (
            <RiArrowRightSLine
              aria-hidden="true"
              data-slot="tree-view-row-chevron"
              className={treeViewChevronVariants({ expanded, motion })}
            />
          ) : (
            <ChevronSpacer />
          )}
          {children}
        </div>
      </TreeViewRowContext.Provider>
    );
  },
);

TreeViewRow.displayName = 'TreeViewRow';

export { TreeViewRow };
