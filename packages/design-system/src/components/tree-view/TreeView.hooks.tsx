import { useComposedRefs } from '@radix-ui/react-compose-refs';
import type React from 'react';
import { useContext, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { TreeViewLevelContext, useTreeViewContext } from './TreeView.context';
import type { TreeViewItemContextType } from './TreeView.types';

type TreeViewNodeOptions = {
  value: string;
  disabled: boolean;
  isBranch: boolean;
  ref: React.ForwardedRef<HTMLLIElement>;
};

type TreeViewNode = {
  context: TreeViewItemContextType;
  nodeProps: React.LiHTMLAttributes<HTMLLIElement> & { 'data-value': string };
  composedRef: React.Ref<HTMLLIElement>;
};

/** What a branch and a leaf share: the treeitem's ARIA, its context and its focus hand-off. */
export const useTreeViewNode = ({
  value,
  disabled,
  isBranch,
  ref,
}: TreeViewNodeOptions): TreeViewNode => {
  const { currentValue, currentExpanded, motion, restoreFocus } = useTreeViewContext();
  const level = useContext(TreeViewLevelContext);
  const generatedLabelId = useId();
  const generatedSuffixId = useId();
  const [customLabelId, setLabelId] = useState<string>();
  const [suffixId, setSuffixId] = useState<string>();
  const element = useRef<HTMLLIElement>(null);
  const composedRef = useComposedRefs(ref, element);

  const expanded = isBranch && currentExpanded.includes(value);
  const selected = !isBranch && currentValue === value;

  // Runs while the item is still in the document, so the tree can find where the focus goes.
  useLayoutEffect(() => {
    const node = element.current;
    return () => {
      if (node && node.ownerDocument.activeElement === node) restoreFocus(node);
    };
  }, [restoreFocus]);

  const context = useMemo<TreeViewItemContextType>(
    () => ({
      isBranch,
      expanded,
      selected,
      disabled,
      motion,
      generatedLabelId,
      generatedSuffixId,
      setLabelId,
      setSuffixId,
    }),
    [isBranch, expanded, selected, disabled, motion, generatedLabelId, generatedSuffixId],
  );

  const nodeProps: TreeViewNode['nodeProps'] = {
    role: 'treeitem',
    'data-value': value,
    'aria-level': level,
    'aria-labelledby': customLabelId ?? generatedLabelId,
    // The suffix (a count, "modified") is read after the name, not as part of it.
    'aria-describedby': suffixId,
    'aria-expanded': isBranch ? expanded : undefined,
    'aria-selected': isBranch ? undefined : selected,
    'aria-disabled': disabled || undefined,
    tabIndex: -1,
  };

  return { context, nodeProps, composedRef };
};
