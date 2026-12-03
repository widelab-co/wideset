import React from 'react';
import { cn } from 'src/lib/utils';

import { useAssertInTreeViewRow, useTreeViewItemContext } from './TreeView.context';
import type { TreeViewLabelProps } from './TreeView.types';

const TreeViewLabel = React.forwardRef<HTMLSpanElement, TreeViewLabelProps>(
  ({ id, className, children, dangerouslySetInnerHTML, ...props }, ref) => {
    const { generatedLabelId } = useTreeViewItemContext();
    useAssertInTreeViewRow('TreeView.Label');

    return (
      <span
        ref={ref}
        id={id ?? generatedLabelId}
        data-slot="tree-view-label"
        className={cn('min-w-0 flex-1 truncate', className)}
        {...props}
        dangerouslySetInnerHTML={id === undefined ? dangerouslySetInnerHTML : undefined}
      >
        {id === undefined ? (
          children
        ) : (
          // The item points at the generated id, which exists before this label renders; a
          // caller's id stays on the outer span.
          <span id={generatedLabelId} dangerouslySetInnerHTML={dangerouslySetInnerHTML}>
            {children}
          </span>
        )}
      </span>
    );
  },
);

TreeViewLabel.displayName = 'TreeViewLabel';

export { TreeViewLabel };
