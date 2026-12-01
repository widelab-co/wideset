import type { RemixiconComponentType } from '@remixicon/react';
import type { HTMLAttributes, LiHTMLAttributes } from 'react';

import type { MotionProps } from '../../motion/Motion.types';
import type { RemixiconProps } from '../../types/icon.types';
import type { TreeViewBranch } from './TreeViewBranch';
import type { TreeViewGroup } from './TreeViewGroup';
import type { TreeViewIcon } from './TreeViewIcon';
import type { TreeViewItem } from './TreeViewItem';
import type { TreeViewLabel } from './TreeViewLabel';
import type { TreeViewRow } from './TreeViewRow';
import type { TreeViewSuffix } from './TreeViewSuffix';

/**
 * A hierarchy of items that fold open and shut, such as files and folders. Name the tree with
 * `aria-label` or `aria-labelledby`.
 */
export type TreeViewProps = Omit<HTMLAttributes<HTMLUListElement>, 'defaultValue'> &
  MotionProps & {
    /**
     * The `value` of the selected item (controlled). Only a `TreeView.Item` is selected; a
     * `TreeView.Branch` folds open and shut instead. For a controlled tree with
     * nothing selected, pass `""`: `undefined` hands the selection back to the tree.
     */
    value?: string;
    /** The item selected on first render (uncontrolled). */
    defaultValue?: string;
    /** Fired with the item's `value` when an item is selected by click, Enter or Space. */
    onValueChange?: (value: string) => void;
    /** The `value`s of the open branches (controlled). */
    expanded?: string[];
    /**
     * The `value`s of the branches open on first render (uncontrolled).
     * @default []
     */
    defaultExpanded?: string[];
    /** Fired with every open branch's `value` when a branch folds open or shut. */
    onExpandedChange?: (expanded: string[]) => void;
  };

/**
 * A leaf of the tree, such as a file: selected by click, Enter or Space. Its children are its
 * row (`TreeView.Icon`, `TreeView.Label`, `TreeView.Suffix`); it lays them out itself. Every
 * item needs a `TreeView.Label`: it is the item's name and what type-ahead matches.
 */
export type TreeViewItemProps = Omit<LiHTMLAttributes<HTMLLIElement>, 'value'> & {
  /** Identifies the item in `value`. Unique across the tree. */
  value: string;
  /**
   * The item stays in the keyboard order but cannot be selected.
   * @default false
   */
  disabled?: boolean;
};

/**
 * An item that holds others, such as a folder: it folds open and shut by click, Enter, Space
 * and the Left and Right arrows. Its children are a `TreeView.Row` and a `TreeView.Group`.
 */
export type TreeViewBranchProps = Omit<LiHTMLAttributes<HTMLLIElement>, 'value'> & {
  /** Identifies the branch in `expanded`. Unique across the tree. */
  value: string;
  /**
   * The branch stays in the keyboard order but cannot be folded.
   * @default false
   */
  disabled?: boolean;
};

/** A branch's row: its icon, label and suffix, after a chevron that turns when it opens. */
export type TreeViewRowProps = HTMLAttributes<HTMLDivElement>;

/** A branch's items, one level in; shown only while the branch is open. */
export type TreeViewGroupProps = HTMLAttributes<HTMLUListElement>;

/** The item's name, required in every item; the tree reads it out and types ahead to it. */
export type TreeViewLabelProps = HTMLAttributes<HTMLSpanElement>;

/** Trailing content at the end of a row: a count, a status letter, a dot. One per item. */
export type TreeViewSuffixProps = HTMLAttributes<HTMLSpanElement>;

/** An icon before the item's label. */
export type TreeViewIconProps = RemixiconProps & {
  /** The icon component, from `@remixicon/react`. */
  icon: RemixiconComponentType;
  /** Shown instead of `icon` while the branch is open, such as an open folder. */
  expandedIcon?: RemixiconComponentType;
};

export type TreeViewContextType = {
  currentValue: string | undefined;
  currentExpanded: string[];
  motion: boolean;
  /** Called by an item that unmounts while it has the focus. */
  restoreFocus: (item: HTMLElement) => void;
};

export type TreeViewItemContextType = {
  isBranch: boolean;
  expanded: boolean;
  selected: boolean;
  disabled: boolean;
  motion: boolean;
  generatedLabelId: string;
  generatedSuffixId: string;
  /** A label with its own `id` gives it to the item's `aria-labelledby`. */
  setLabelId: (id: string | undefined) => void;
  /** A suffix gives its `id` to the item's `aria-describedby` while it is there. */
  setSuffixId: (id: string | undefined) => void;
};

export type TreeViewWithSubComponents = React.ForwardRefExoticComponent<
  React.PropsWithoutRef<TreeViewProps> & React.RefAttributes<HTMLUListElement>
> & {
  displayName?: string;
  Branch: typeof TreeViewBranch;
  Item: typeof TreeViewItem;
  Row: typeof TreeViewRow;
  Group: typeof TreeViewGroup;
  Icon: typeof TreeViewIcon;
  Label: typeof TreeViewLabel;
  Suffix: typeof TreeViewSuffix;
};
