import { useComposedRefs } from '@radix-ui/react-compose-refs';
import React, { useMemo, useRef, useState } from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { TreeViewContext } from './TreeView.context';
import { useTreeViewFocus } from './TreeView.hooks';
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

    const { isTabbingOut, tabOut, handleFocus, handleBlur, restoreFocus } = useTreeViewFocus({
      tree,
      currentValue,
      onFocus,
      onBlur,
    });

    const toggle = (item: string) => {
      const next = currentExpanded.includes(item)
        ? currentExpanded.filter((open) => open !== item)
        : [...currentExpanded, item];
      if (!isExpandedControlled) setInternalExpanded(next);
      onExpandedChange?.(next);
    };

    const activate = (item: HTMLElement) => {
      if (item.getAttribute('aria-disabled') === 'true') return;
      const itemValue = item.dataset.value ?? '';
      if (item.hasAttribute('aria-expanded')) return toggle(itemValue);
      if (!isControlled) setInternalValue(itemValue);
      onValueChange?.(itemValue);
    };

    const handleClick = (event: React.MouseEvent<HTMLUListElement>) => {
      onClick?.(event);
      const row = (event.target as HTMLElement).closest('[data-tree-view-row]');
      const item = row?.closest<HTMLElement>('[role="treeitem"]');
      if (!event.defaultPrevented && item) activate(item);
    };

    const focusElement = (item: HTMLElement | null | undefined) => item?.focus();

    const handleKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
      onKeyDown?.(event);
      const root = tree.current;
      const item = event.target as HTMLElement;
      if (event.defaultPrevented || !root || item.getAttribute('role') !== 'treeitem') return;
      if (event.key === 'Tab' && event.shiftKey) return tabOut();
      // Chords belong to the browser (Alt+Left is Back), but AltGr and Option type letters.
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
          // An open group with nothing in it keeps the focus here.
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
          if (!isPrinted) return;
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
