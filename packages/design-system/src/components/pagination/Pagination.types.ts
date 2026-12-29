import type { ComponentProps, ComponentType, Ref } from 'react';

import type { MotionProps } from '../../motion/Motion.types';

export type PaginationType = 'numbers' | 'overflow';

/** Props for the `<nav>` root that wraps the page controls. */
export type PaginationProps = ComponentProps<'nav'> &
  MotionProps & {
    /** Controlled active page value. */
    activePage?: number;
    /** Initial active page in uncontrolled mode. */
    defaultActivePage?: number;
    /** Total pages available. Pass 0 when there are no results: Pagination then renders nothing. */
    pagesCount?: number;
    /** Called whenever the active page changes. */
    onChangeActivePage?: (page: number) => void;
    /** Controlled rows-per-page value. */
    itemsPerPage?: number;
    /** Initial rows-per-page value in uncontrolled mode. */
    defaultItemsPerPage?: number;
    /** Called whenever the rows-per-page selection changes. */
    onChangeItemsPerPage?: (itemsPerPage: number) => void;
    /** Visible label shown before the rows-per-page select. */
    rowsPerPageLabel?: string;
    /** Visible previous button label in overflow mode. */
    prevLabel?: string;
    /** Visible next button label in overflow mode. */
    nextLabel?: string;
    /** Visible label shown before the total page count in overflow mode. */
    ofLabel?: string;
    /** Accessible label for the pagination nav element. Defaults to `'pagination'`. */
    navigationAriaLabel?: string;
    /** Accessible label for the previous-page button when it has no visible text. Defaults to `'Go to previous page'`. */
    prevPageAriaLabel?: string;
    /** Accessible label for the next-page button when it has no visible text. Defaults to `'Go to next page'`. */
    nextPageAriaLabel?: string;
    /** Returns the accessible label for the ellipsis page-range select. Receives the first and last hidden page numbers. Defaults to `` `Select page between ${from} and ${to}` ``. */
    selectPageAriaLabel?: (from: number, to: number) => string;
    /** Placeholder shown inside the ellipsis page-range select trigger. Defaults to `'...'`. */
    ellipsisPlaceholder?: string;
    /** Maximum number of numbered page buttons rendered around the current page. */
    maxVisiblePages?: number;
    /** Pagination layout variant. Use `numbers` for direct page buttons or `overflow` for compact navigation. Page-link parts follow it too. */
    type?: PaginationType;
    /** Rows-per-page options. Pass `false` to hide the rows-per-page section entirely. */
    rowsPerPageOptions?: number[] | false;
  };

/** The control choosing how many rows appear on a page. */
export type PaginationRowsPerPageProps = ComponentProps<'div'> &
  MotionProps & {
    /** Optional override for the rows-per-page label. */
    label?: string;
    /** Optional override for the selectable rows-per-page options. */
    options?: number[];
  };

/** The page number controls. */
export type PaginationNumbersProps = ComponentProps<'div'> & MotionProps;

/** The compact previous and next page controls. */
export type PaginationOverflowProps = ComponentProps<'div'> &
  MotionProps & {
    /** Optional override for the previous button label. */
    prevLabel?: string;
    /** Optional override for the next button label. */
    nextLabel?: string;
    /** Optional override for the label shown before the total page count. */
    ofLabel?: string;
  };

/** The list holding page links, for pages that each have their own URL. Use instead of `Numbers`. */
export type PaginationPagesProps = ComponentProps<'ul'>;

type PaginationLinkBaseProps = ComponentProps<'a'> &
  MotionProps & {
    /** Renders your own link element, such as a router `<Link href="…" />`, in place of the `<a>`. The part supplies its label. */
    asChild?: boolean;
  };

/** A link to one page. Its label is the page number. */
export type PaginationLinkProps = PaginationLinkBaseProps & {
  /** The page this link goes to. It is marked as current when it equals `activePage`. */
  page: number;
};

type PaginationStepLinkBaseProps = Omit<PaginationLinkBaseProps, 'ref'> & {
  /** Receives the link, or the disabled `<button>` that replaces it on the first or last page. */
  ref?: Ref<HTMLAnchorElement | HTMLButtonElement>;
};

/** The link to the previous page. It becomes a disabled button on the first page. */
export type PaginationPreviousProps = PaginationStepLinkBaseProps;

/** The link to the next page. It becomes a disabled button on the last page. */
export type PaginationNextProps = PaginationStepLinkBaseProps;

/** The "…" menu listing the pages between two visible page links. */
export type PaginationEllipsisProps = ComponentProps<'li'> &
  MotionProps & {
    /** The hidden pages, as `getPaginationRange` returns them. They name the menu button. */
    pages: number[];
    /** Accessible name for the menu button. Defaults to `selectPageAriaLabel(first, last)`. */
    'aria-label'?: string;
  };

/** The page picker of the `overflow` layout: a menu of page links, followed by the page count. */
export type PaginationPageMenuProps = ComponentProps<'li'> &
  MotionProps & {
    /** Accessible name for the menu button. Defaults to the visible text, such as "3 of 20". */
    'aria-label'?: string;
  };

/** A link to one page inside `Pagination.Ellipsis` or `Pagination.PageMenu`. Its label is the page number; the active page is checked. */
export type PaginationMenuItemProps = PaginationLinkBaseProps & {
  /** The page this link goes to. */
  page: number;
};

export type PaginationPagesContextValue = {
  registerPageLink: (page: number, element: HTMLElement | null) => void;
  focusPageWhenActive: (page: number | null) => void;
};

export type PaginationPageMenuContextValue = {
  registerCurrentItem: (element: HTMLElement | null) => void;
};

export type PaginationContextValue = {
  type: PaginationType;
  localActivePage: number;
  pagesCount: number;
  localItemsPerPage: number;
  rowsPerPageLabel: string;
  prevLabel: string;
  nextLabel: string;
  ofLabel: string;
  navigationAriaLabel: string;
  prevPageAriaLabel: string;
  nextPageAriaLabel: string;
  selectPageAriaLabel: (from: number, to: number) => string;
  ellipsisPlaceholder: string;
  maxVisiblePages: number;
  rowsPerPageOptions: number[];
  onChange: (value: number) => void;
  onItemsPerPageChange: (value: string) => void;
  motion: boolean;
};

export type PaginationWithSubComponents = ComponentType<PaginationProps> & {
  RowsPerPage: ComponentType<PaginationRowsPerPageProps>;
  Numbers: ComponentType<PaginationNumbersProps>;
  Overflow: ComponentType<PaginationOverflowProps>;
  Pages: ComponentType<PaginationPagesProps>;
  Link: ComponentType<PaginationLinkProps>;
  Previous: ComponentType<PaginationPreviousProps>;
  Next: ComponentType<PaginationNextProps>;
  Ellipsis: ComponentType<PaginationEllipsisProps>;
  PageMenu: ComponentType<PaginationPageMenuProps>;
  MenuItem: ComponentType<PaginationMenuItemProps>;
};
