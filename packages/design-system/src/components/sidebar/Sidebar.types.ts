import type { RemixiconComponentType } from '@remixicon/react';
import type { VariantProps } from 'class-variance-authority';
import type * as React from 'react';

import type { MotionProps } from '../../motion/Motion.types';
import type { sidebarVariants } from './Sidebar.variants';

/** The collapsed state, controlled or uncontrolled. Shared by `Sidebar` and `SidebarProvider`. */
type SidebarStateProps = {
  /** Whether the sidebar starts collapsed in uncontrolled mode. Has no effect when `collapsed` is provided. */
  defaultCollapsed?: boolean;
  /** Controls the collapsed state. When provided, the sidebar is in controlled mode. */
  collapsed?: boolean;
  /** Fired when the collapsed state changes. Receives the new `collapsed` value. */
  onCollapsedChange?: (collapsed: boolean) => void;
};

/**
 * Props for `SidebarProvider`: the collapsed state held above the sidebar, so a `Sidebar.Trigger`
 * or `useSidebar()` works anywhere under it.
 */
export type SidebarProviderProps = SidebarStateProps &
  MotionProps & {
    /** The sidebar and everything that reads its state: the page, its top bar. */
    children?: React.ReactNode;
  };

/** What `useSidebar()` returns. */
export type SidebarState = {
  /** Whether the sidebar is collapsed to its rail. */
  collapsed: boolean;
  /** Sets the collapsed state. In controlled mode it only calls `onCollapsedChange`. */
  setCollapsed: (collapsed: boolean) => void;
  /** Flips the collapsed state. */
  toggle: () => void;
};

/**
 * Props for the root Sidebar container. Supports both controlled and uncontrolled collapsed
 * state. Under a `SidebarProvider` the state props go on the provider; here they are ignored.
 */
export type SidebarProps = React.HTMLAttributes<HTMLDivElement> &
  SidebarStateProps & {
    /**
     * What the sidebar sits on. Inside an `AppShell` it follows the app's direction, so leave it
     * off there; set it to override the direction, or for a sidebar outside an `AppShell`.
     * `page`: the page's white with a subtle line on its right edge (Flat).
     * `tinted`: a grey tint over the app's white, no line (Frame).
     * `frame`: no fill and no line, so it shows the grey app frame behind it, its nav centred in
     * the column beside an inset page (Inset, Canvas).
     * @default the AppShell direction's surface, `page` outside an AppShell
     */
    surface?: NonNullable<VariantProps<typeof sidebarVariants>['surface']>;
  } & MotionProps;

/**
 * Props for the Sidebar header — the title/branding row: its content, then a `Sidebar.Trigger`
 * as its last child. Never scrolls; hidden when empty. It lays the two out in a row and carries
 * its own vertical padding, so its height is the same collapsed and expanded.
 */
export type SidebarHeaderProps = React.HTMLAttributes<HTMLDivElement>;

/** Props for the sidebar's bottom area (invite, account). Pinned to the bottom, never scrolls. */
export type SidebarFooterProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Props for the sidebar's content: everything between the header and the footer. It takes the
 * height they leave and scrolls its overflow in a `ScrollArea`.
 */
export type SidebarContentProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Props for a Sidebar group: a run of items. Its content stays mounted in both modes. With a
 * `Sidebar.GroupTitle` inside, it is a `role="group"` named by that title.
 */
export type SidebarGroupProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Props for a group's title ("Products"), the first child of a `Sidebar.Group`. Collapsed, it
 * keeps its height, the rail cuts it short ("P…") and hovering it shows the whole title in a
 * tooltip on the right.
 */
export type SidebarGroupTitleProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Props for a group's one action, an `IconButton size="xs"` ("+"), written right after the
 * `Sidebar.GroupTitle` whose row it ends. Hidden when the sidebar is collapsed.
 */
export type SidebarGroupActionProps = React.HTMLAttributes<HTMLDivElement>;

/** Shared options for a navigation item. */
type SidebarItemBaseProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
  /** Leading icon. The only part of the row the collapsed sidebar shows. */
  icon?: RemixiconComponentType;
  /**
   * Row label. Collapsed, it stays in the row and fades out, so the link keeps its name and the
   * icon never moves.
   */
  label?: React.ReactNode;
  /**
   * Trailing content on the row's right edge: a count (`3`) or a `StatusBadge`. Not interactive,
   * since the row is a link. Fades out when the sidebar is collapsed.
   */
  suffix?: React.ReactNode;
  /**
   * Shows the `suffix` only while the row is hovered or has keyboard focus, as for a keyboard
   * shortcut (`⌘1`): a hint, not content. It keeps its space, so the label never shifts. Leave it
   * off for counts and badges, which are content.
   */
  suffixOnHover?: boolean;
  /**
   * A child of the item above it (Figma `Nesting=Level 1`), e.g. a page inside "Pages": indented
   * so its icon starts under the parent's label. One level only; the indent is the whole cue, so
   * draw no guide line. Collapsed, nested items line up like the rest.
   */
  nested?: boolean;
  /** Marks the row as the current page: active styling plus `aria-current="page"`. */
  active?: boolean;
  /** Blocks navigation and applies disabled styling via `aria-disabled`. */
  disabled?: boolean;
} & MotionProps;

/** Props for a Sidebar navigation row. Renders an `<a>`; use `asChild` for a router Link. */
export type SidebarItemProps = SidebarItemBaseProps &
  (
    | {
        /** Merges props onto the child element instead of rendering an `<a>` — e.g. a react-router or tanstack-router `Link`. The icon and label are injected into it. */
        asChild: true;
        /** The element to render as, e.g. `<Link to="/dashboard" />`. Required with `asChild`. */
        children: React.ReactElement;
      }
    | {
        /** Renders the built-in item element; use the slotted branch for custom links. */
        asChild?: false;
        children?: never;
      }
  );

/** Props for the Sidebar toggle trigger button. */
export type SidebarTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Merges props onto the immediate child element instead of rendering the default icon button. */
  asChild?: boolean;
  /** Accessible label used when the sidebar is collapsed (button expands it). Defaults to `'Expand sidebar'`. Ignored when `aria-label` is set explicitly. */
  expandLabel?: string;
  /** Accessible label used when the sidebar is expanded (button collapses it). Defaults to `'Collapse sidebar'`. Ignored when `aria-label` is set explicitly. */
  collapseLabel?: string;
} & MotionProps;

export type SidebarContextValue = {
  isCollapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  toggle: () => void;
  motion: boolean;
  /** The root element's `id`, referenced by the trigger's `aria-controls`. */
  sidebarId: string;
  /** Called by the sidebar with its own `id`, so a trigger outside it points at that element. */
  registerSidebarId: (id: string | undefined) => void;
  /** True for the parts inside the sidebar's element, false for a trigger out on the page. */
  insideSidebar: boolean;
};

export type SidebarGroupContextValue = {
  /** The `id` of the title's text, referenced by the group's `aria-labelledby`. */
  titleId: string;
  /** Called by the title when it mounts and unmounts, so only a titled group is a `role="group"`. */
  setTitled: (titled: boolean) => void;
};
