/** Use page links when each page has its own URL, so results can be shared or opened in a new tab. `getPaginationRange` returns the pages and ellipses to render, the same ones the numbered layout shows. Each part takes your router's link through `asChild`, for example `<Pagination.Link page={3} asChild><Link href="?page=3" /></Pagination.Link>`, and adds the page number itself. The links navigate instead of reporting a page change, so read the page from the URL, turn it into a page that exists with `clampPage`, and pass it as `activePage` before building any link: here it comes from the hash, with a router it is your search param. */
import { clampPage, getPaginationRange, Pagination } from '@wideset/react';
import { useSyncExternalStore } from 'react';

const PAGES_COUNT = 20;
const FIRST_SHOWN_PAGE = 6;

const pageHref = (page: number) => `#results-page-${page}`;

const subscribeToHash = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

const readPageFromHash = () => {
  const hashPage = window.location.hash.match(/^#results-page-(.*)$/)?.[1];
  return hashPage === undefined ? FIRST_SHOWN_PAGE : clampPage(Number(hashPage), PAGES_COUNT);
};

function ResultsPagination({ page }: { page: number }) {
  return (
    <Pagination
      activePage={page}
      pagesCount={PAGES_COUNT}
      navigationAriaLabel="Search results pages"
    >
      <Pagination.Pages>
        <Pagination.Previous href={pageHref(page - 1)} />

        {getPaginationRange(page, PAGES_COUNT).map((item) =>
          item.type === 'page' ? (
            <Pagination.Link key={item.page} page={item.page} href={pageHref(item.page)} />
          ) : (
            <Pagination.Ellipsis key={item.key} pages={item.pages}>
              {item.pages.map((hiddenPage) => (
                <Pagination.MenuItem
                  key={hiddenPage}
                  page={hiddenPage}
                  href={pageHref(hiddenPage)}
                />
              ))}
            </Pagination.Ellipsis>
          ),
        )}

        <Pagination.Next href={pageHref(page + 1)} />
      </Pagination.Pages>
    </Pagination>
  );
}

export default function PaginationPageLinks() {
  const page = useSyncExternalStore(subscribeToHash, readPageFromHash, () => FIRST_SHOWN_PAGE);

  return <ResultsPagination page={page} />;
}
