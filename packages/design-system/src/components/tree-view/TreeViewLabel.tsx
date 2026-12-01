import React, { useEffect } from 'react';
import { cn } from 'src/lib/utils';

import { useTreeViewItemContext } from './TreeView.context';
import type { TreeViewLabelProps } from './TreeView.types';

const TreeViewLabel = React.forwardRef<HTMLSpanElement, TreeViewLabelProps>(
  ({ id, className, ...props }, ref) => {
    const { generatedLabelId, setLabelId } = useTreeViewItemContext();
    useEffect(() => setLabelId(id), [id, setLabelId]);

    return (
      <span
        ref={ref}
        id={id ?? generatedLabelId}
        data-slot="tree-view-label"
        className={cn('min-w-0 flex-1 truncate', className)}
        {...props}
      />
    );
  },
);

TreeViewLabel.displayName = 'TreeViewLabel';

export { TreeViewLabel };
