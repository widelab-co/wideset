/**
 * Turns any value into a page that exists: a whole number from 1 to `pagesCount`. A value that is
 * not a number, such as `Number('abc')` from a URL, becomes page 1.
 */
export const clampPage = (value: number, pagesCount: number) => {
  if (pagesCount <= 0 || !Number.isFinite(value)) return 1;

  return Math.min(Math.max(1, Math.floor(value)), pagesCount);
};

export const getPagesToDisplay = (activePage: number, pagesCount: number, maxVisiblePages = 7) => {
  if (pagesCount <= 0) return;

  const safeMaxVisiblePages = Math.max(1, Math.floor(maxVisiblePages));
  const clampedActivePage = clampPage(activePage, pagesCount);

  const allPages = Array.from({ length: pagesCount }).map((_, index) => index + 1);

  if (pagesCount <= safeMaxVisiblePages) return allPages;

  if (safeMaxVisiblePages === 1) {
    return [clampedActivePage];
  }

  if (safeMaxVisiblePages === 2) {
    if (clampedActivePage <= 1) return [1, 2];
    if (clampedActivePage >= pagesCount) return [pagesCount - 1, pagesCount];

    return [clampedActivePage, clampedActivePage + 1];
  }

  const middleSlots = safeMaxVisiblePages - 2;
  const edgeThreshold = safeMaxVisiblePages - 2;

  if (clampedActivePage <= edgeThreshold)
    return [...allPages.slice(0, safeMaxVisiblePages - 1), pagesCount];

  if (clampedActivePage >= pagesCount - (edgeThreshold - 1))
    return [1, ...allPages.slice(-(safeMaxVisiblePages - 1))];

  let start = clampedActivePage - Math.floor(middleSlots / 2);
  let end = start + middleSlots - 1;

  if (start < 2) {
    start = 2;
    end = start + middleSlots - 1;
  }

  if (end > pagesCount - 1) {
    end = pagesCount - 1;
    start = end - middleSlots + 1;
  }

  return [1, ...allPages.slice(start - 1, end), pagesCount];
};

/** One entry of a page list: a page to link to, or an ellipsis standing in for the pages it hides. */
export type PaginationRangeItem =
  { type: 'page'; page: number } | { type: 'ellipsis'; key: string; pages: number[] };

/**
 * The pages to show around `activePage`, with an ellipsis for each run of hidden pages. Uses the
 * same windowing as `Pagination.Numbers`, so a bar of `Pagination.Link` parts matches it. Safe to
 * call in a React Server Component.
 */
export const getPaginationRange = (
  activePage: number,
  pagesCount: number,
  maxVisiblePages = 7,
): PaginationRangeItem[] => {
  const pages = getPagesToDisplay(activePage, pagesCount, maxVisiblePages) ?? [];

  return pages.flatMap((page, index): PaginationRangeItem[] => {
    const previousPage = pages[index - 1];
    const pageItem = { type: 'page', page } as const;

    if (previousPage === undefined || page - previousPage <= 1) return [pageItem];

    return [
      {
        type: 'ellipsis',
        key: `ellipsis-${previousPage}-${page}`,
        pages: Array.from(
          { length: page - previousPage - 1 },
          (_, offset) => previousPage + offset + 1,
        ),
      },
      pageItem,
    ];
  });
};
