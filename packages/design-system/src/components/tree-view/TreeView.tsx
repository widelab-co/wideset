import { useComposedRefs } from '@radix-ui/react-compose-refs';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { TreeViewContext } from './TreeView.context';
import { parentItem, typeAheadTarget, visibleItems } from './TreeView.logic';
import type { TreeViewProps, TreeViewWithSubComponents } from './TreeView.types';
import { treeViewRootClassName } from './TreeView.variants';
import { TreeViewBranch } from './TreeViewBranch';
import { TreeViewGroup } from './TreeViewGroup';
import { TreeViewIcon } from './TreeViewIcon';
import { TreeViewItem } from './TreeViewItem';
import { TreeViewLabel } from './TreeViewLabel';
import { TreeViewRow } from './TreeViewRow';
import { TreeViewSuffix } from './TreeViewSuffix';

const TreeView = React.forwardRef<HTMLUListElement, TreeViewProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      expanded,
      defaultExpanded = [],
      onExpandedChange,
      defaultMotion,
      className,
      onClick,
      onKeyDown,
      onFocus,
      onBlur,
      children,
      ...props
    },
    ref,
  ) => {
    const motion = useDefaultMotion(defaultMotion);
    const tree = useRef<HTMLUListElement>(null);
    const composedRef = useComposedRefs(ref, tree);

    const [internalValue, setInternalValue] = useState(defaultValue);
    const isControlled = value !== undefined;
    const currentValue = isControlled ? value : internalValue;

    const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
    const isExpandedControlled = expanded !== undefined;
    const currentExpanded = isExpandedControlled ? expanded : internalExpanded;

    // Tab enters the tree on the list itself, which hands the focus on (as Radix's roving focus
    // does), so no item has to hold the tab stop in state and an arrow key re-renders nothing.
    const lastFocused = useRef<string | undefined>(undefined);
    const [isTabbingOut, setIsTabbingOut] = useState(false);
    useEffect(() => {
      lastFocused.current = undefined;
    }, [currentValue]);

    const toggle = (item: string) => {
      const next = currentExpanded.includes(item)
        ? currentExpanded.filter((open) => open !== item)
        : [...currentExpanded, item];
      if (!isExpandedControlled) setInternalExpanded(next);
      onExpandedChange?.(next);
    };

    /** A branch folds open or shut; a leaf is selected. A disabled item does neither. */
    const activate = (item: HTMLElement) => {
      if (item.getAttribute('aria-disabled') === 'true') return;
      const itemValue = item.dataset.value ?? '';
      if (item.hasAttribute('aria-expanded')) return toggle(itemValue);
      if (!isControlled) setInternalValue(itemValue);
      onValueChange?.(itemValue);
    };

    /** A click on an item's row activates the item that holds the row. */
    const handleClick = (event: React.MouseEvent<HTMLUListElement>) => {
      onClick?.(event);
      const row = (event.target as HTMLElement).closest('[data-tree-view-row]');
      const item = row?.closest<HTMLElement>('[role="treeitem"]');
      if (!event.defaultPrevented && item) activate(item);
    };

    const focusElement = (item: HTMLElement | null | undefined) => item?.focus();

    /** The list hands the focus to the last focused item, else the selected one, else the first. */
    const handleFocus = (event: React.FocusEvent<HTMLUListElement>) => {
      onFocus?.(event);
      const root = tree.current;
      const target = event.target as HTMLElement;
      if (target.getAttribute('role') === 'treeitem') lastFocused.current = target.dataset.value;
      if (event.defaultPrevented || !root || target !== root) return;
      const items = visibleItems(root);
      const byValue = (value: string | undefined) =>
        items.find((item) => item.dataset.value === value);
      focusElement(byValue(lastFocused.current) ?? byValue(currentValue) ?? items[0]);
    };

    const handleBlur = (event: React.FocusEvent<HTMLUListElement>) => {
      onBlur?.(event);
      if (!tree.current?.contains(event.relatedTarget)) setIsTabbingOut(false);
    };

    // A removed item that had the focus passes it to its parent, else the nearest item.
    const restoreFocus = useCallback((removed: HTMLElement) => {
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
        candidates.find((item) => item.isConnected)?.focus();
      });
    }, []);

    /** Arrow keys, Home, End, Enter, Space and type-ahead, as the WAI-ARIA tree pattern has them. */
    const handleKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
      onKeyDown?.(event);
      const root = tree.current;
      const item = event.target as HTMLElement;
      if (event.defaultPrevented || !root || item.getAttribute('role') !== 'treeitem') return;
      if (event.key === 'Tab' && event.shiftKey) return setIsTabbingOut(true);
      // Alt+Left is the browser's Back, Ctrl/Cmd+Home scroll the page: leave chords alone. A
      // letter typed with a modifier still types ahead: AltGr (Ctrl+Alt on Windows) and Option
      // on a Mac type letters such as ł or ż.
      const isAltGraph = event.getModifierState('AltGraph');
      const isPrinted = event.key.length === 1;
      if (event.metaKey || (event.ctrlKey && !isAltGraph) || (event.altKey && !isPrinted)) return;

      const items = visibleItems(root);
      const index = items.indexOf(item);
      const isOpen = item.getAttribute('aria-expanded') === 'true';
      const isShut = item.getAttribute('aria-expanded') === 'false';

      switch (event.key) {
        case 'ArrowDown':
          focusElement(items[index + 1]);
          break;
        case 'ArrowUp':
          focusElement(items[index - 1]);
          break;
        case 'Home':
          focusElement(items[0]);
          break;
        case 'End':
          focusElement(items[items.length - 1]);
          break;
        case 'ArrowRight': {
          // Into the group's first item; an open group with nothing in it keeps the focus here.
          const next = items[index + 1];
          if (isOpen && next && item.contains(next)) focusElement(next);
          else if (isShut) activate(item);
          break;
        }
        case 'ArrowLeft':
          // A disabled open branch cannot shut, so Left goes on to its parent.
          if (isOpen && item.getAttribute('aria-disabled') !== 'true') activate(item);
          else focusElement(parentItem(item));
          break;
        case 'Enter':
        case ' ':
          activate(item);
          break;
        default:
          if (event.key.length !== 1) return;
          focusElement(typeAheadTarget(items, index, event.key));
      }
      event.preventDefault();
    };

    const context = useMemo(
      () => ({
        currentValue,
        currentExpanded,
        motion,
        restoreFocus,
      }),
      [currentValue, currentExpanded, motion, restoreFocus],
    );

    return (
      <TreeViewContext.Provider value={context}>
        <ul
          ref={composedRef}
          role="tree"
          data-slot="tree-view"
          tabIndex={isTabbingOut ? -1 : 0}
          className={cn(treeViewRootClassName, className)}
          onClick={handleClick}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          {...props}
        >
          {children}
        </ul>
      </TreeViewContext.Provider>
    );
  },
) as TreeViewWithSubComponents;

TreeView.displayName = 'TreeView';
TreeView.Branch = TreeViewBranch;
TreeView.Item = TreeViewItem;
TreeView.Row = TreeViewRow;
TreeView.Group = TreeViewGroup;
TreeView.Icon = TreeViewIcon;
TreeView.Label = TreeViewLabel;
TreeView.Suffix = TreeViewSuffix;

export {
  TreeView,
  TreeViewBranch,
  TreeViewGroup,
  TreeViewIcon,
  TreeViewItem,
  TreeViewLabel,
  TreeViewRow,
  TreeViewSuffix,
};
