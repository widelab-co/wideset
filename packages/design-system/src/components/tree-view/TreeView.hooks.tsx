import { useComposedRefs } from '@radix-ui/react-compose-refs';
import type React from 'react';
import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { TreeViewLevelContext, useTreeViewContext } from './TreeView.context';
import { parentItem, visibleItems } from './TreeView.logic';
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
  const [suffixId, setSuffixId] = useState<string>();
  const element = useRef<HTMLLIElement>(null);
  const composedRef = useComposedRefs(ref, element);

  const expanded = isBranch && currentExpanded.includes(value);
  const selected = !isBranch && value !== '' && currentValue === value;

  // Keep: React runs layout cleanups before it removes the node, so the focus is still on it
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
      setSuffixId,
    }),
    [isBranch, expanded, selected, disabled, motion, generatedLabelId, generatedSuffixId],
  );

  const nodeProps: TreeViewNode['nodeProps'] = {
    role: 'treeitem',
    'data-value': value,
    'aria-level': level,
    'aria-labelledby': generatedLabelId,
    'aria-describedby': suffixId,
    'aria-expanded': isBranch ? expanded : undefined,
    'aria-selected': isBranch ? undefined : selected,
    'aria-disabled': disabled || undefined,
    tabIndex: -1,
  };

  return { context, nodeProps, composedRef };
};

type TreeViewFocusOptions = {
  tree: React.RefObject<HTMLUListElement | null>;
  currentValue: string | undefined;
  onFocus?: React.FocusEventHandler<HTMLUListElement>;
  onBlur?: React.FocusEventHandler<HTMLUListElement>;
};

/** The tree is one tab stop: the list takes Tab and hands the focus to an item. */
export const useTreeViewFocus = ({ tree, currentValue, onFocus, onBlur }: TreeViewFocusOptions) => {
  const lastFocused = useRef<string | undefined>(undefined);
  const [isTabbingOut, setIsTabbingOut] = useState(false);
  useEffect(() => {
    lastFocused.current = undefined;
  }, [currentValue]);

  const tabOut = () => setIsTabbingOut(true);

  const handleFocus = (event: React.FocusEvent<HTMLUListElement>) => {
    onFocus?.(event);
    const root = tree.current;
    const target = event.target as HTMLElement;
    if (target.getAttribute('role') === 'treeitem') lastFocused.current = target.dataset.value;
    if (event.defaultPrevented || !root || target !== root) return;
    const items = visibleItems(root);
    const byValue = (value: string | undefined) =>
      items.find((item) => item.dataset.value === value);
    (byValue(lastFocused.current) ?? byValue(currentValue) ?? items[0])?.focus();
  };

  const handleBlur = (event: React.FocusEvent<HTMLUListElement>) => {
    onBlur?.(event);
    if (!tree.current?.contains(event.relatedTarget)) setIsTabbingOut(false);
  };

  const restoreFocus = useCallback(
    (removed: HTMLElement) => {
      const root = tree.current;
      if (!root) return;
      const items = visibleItems(root);
      const index = items.indexOf(removed);
      const ancestors: HTMLElement[] = [];
      for (let parent = parentItem(removed); parent; parent = parentItem(parent)) {
        ancestors.push(parent);
      }
      const candidates = [
        ...ancestors,
        ...items.slice(index + 1),
        ...items.slice(0, index).reverse(),
      ];
      queueMicrotask(() => {
        const active = root.ownerDocument.activeElement;
        if (active && active !== root.ownerDocument.body) return;
        (candidates.find((item) => item.isConnected) ?? root).focus();
      });
    },
    [tree],
  );

  return { isTabbingOut, tabOut, handleFocus, handleBlur, restoreFocus };
};
