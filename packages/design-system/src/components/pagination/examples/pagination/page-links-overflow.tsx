/** The compact layout works with page links too: set `type="overflow"` and pick the page from `Pagination.PageMenu`, a menu of links in place of the page select. Like the numbered links, each part takes your router's link with `asChild`. */
import { clampPage, Pagination } from '@wideset/react';
import { useSyncExternalStore } from 'react';

const PAGES_COUNT = 20;
const FIRST_SHOWN_PAGE = 6;

const pageHref = (page: number) => `#orders-page-${page}`;

const subscribeToHash = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

const readPageFromHash = () => {
  const hashPage = window.location.hash.match(/^#orders-page-(.*)$/)?.[1];
  return hashPage === undefined ? FIRST_SHOWN_PAGE : clampPage(Number(hashPage), PAGES_COUNT);
};

const pages = Array.from({ length: PAGES_COUNT }, (_, index) => index + 1);

function OrdersPagination({ page }: { page: number }) {
  return (
    <Pagination
      type="overflow"
      activePage={page}
      pagesCount={PAGES_COUNT}
      navigationAriaLabel="Order pages"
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
  const page = useSyncExternalStore(subscribeToHash, readPageFromHash, () => FIRST_SHOWN_PAGE);

  return <OrdersPagination page={page} />;
}
