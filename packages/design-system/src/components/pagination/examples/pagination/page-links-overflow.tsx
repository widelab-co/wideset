/** The compact layout works with page links too: set `type="overflow"` and pick the page from `Pagination.PageMenu`, a menu of links in place of the page select. Like the numbered links, each part takes your router's link with `asChild`. */
import { Pagination } from '@wideset/react';

const PAGES_COUNT = 20;

const pageHref = (page: number) => `#results-page-${page}`;

const pages = Array.from({ length: PAGES_COUNT }, (_, index) => index + 1);

function ResultsPagination({ page }: { page: number }) {
  return (
    <Pagination
      type="overflow"
      activePage={page}
      pagesCount={PAGES_COUNT}
      navigationAriaLabel="Search results pages"
    >
      <Pagination.Pages>
        <Pagination.Previous href={pageHref(page - 1)} />

        <Pagination.PageMenu>
          {pages.map((menuPage) => (
            <Pagination.MenuItem key={menuPage} page={menuPage} href={pageHref(menuPage)} />
          ))}
        </Pagination.PageMenu>

        <Pagination.Next href={pageHref(page + 1)} />
      </Pagination.Pages>
    </Pagination>
  );
}

export default function PaginationPageLinksOverflow() {
  return <ResultsPagination page={6} />;
}
