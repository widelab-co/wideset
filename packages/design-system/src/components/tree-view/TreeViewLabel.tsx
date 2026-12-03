import React from 'react';
import { cn } from 'src/lib/utils';

import { useTreeViewItemContext, useTreeViewRowContext } from './TreeView.context';
import type { TreeViewLabelProps } from './TreeView.types';

const TreeViewLabel = React.forwardRef<HTMLSpanElement, TreeViewLabelProps>(
  ({ id, className, children, ...props }, ref) => {
    const { generatedLabelId } = useTreeViewItemContext();
    useTreeViewRowContext('TreeView.Label');

    return (
      <span
        ref={ref}
        id={id ?? generatedLabelId}
        data-slot="tree-view-label"
        className={cn('min-w-0 flex-1 truncate', className)}
        {...props}
      >
        {id === undefined ? (
          children
        ) : (
          // The item is named by the generated id, known before this label renders, so the
          // server HTML names it correctly even when the caller takes the label's own id.
          <span id={generatedLabelId}>{children}</span>
        )}
      </span>
    );
  },
);

TreeViewLabel.displayName = 'TreeViewLabel';

export { TreeViewLabel };
