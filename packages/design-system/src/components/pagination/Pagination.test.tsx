import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ComponentProps, createRef, useState } from 'react';
import { getPaginationRange } from 'src/lib/pagination-range';
import { describe, expect, it, vi } from 'vitest';

import { Pagination } from './Pagination';

describe('Pagination', () => {
  it('renders basic pagination with numbers type', () => {
    render(<Pagination pagesCount={5} />);

    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByLabelText('Go to previous page')).toBeInTheDocument();
    expect(screen.getByLabelText('Go to next page')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('renders overflow type pagination', () => {
    render(<Pagination pagesCount={5} type="overflow" />);

    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByText('Prev')).toBeInTheDocument();
    expect(screen.getByText('Next')).toBeInTheDocument();
    expect(screen.getByText('of 5')).toBeInTheDocument();
  });

  it('renders custom ofLabel in overflow type pagination', () => {
    render(<Pagination pagesCount={5} type="overflow" ofLabel="z" />);

    expect(screen.getByText('z 5')).toBeInTheDocument();
  });

  it('renders custom prevLabel and nextLabel in overflow type pagination', () => {
    render(<Pagination pagesCount={5} type="overflow" prevLabel="Wstecz" nextLabel="Dalej" />);

    expect(screen.getByText('Wstecz')).toBeInTheDocument();
    expect(screen.getByText('Dalej')).toBeInTheDocument();
  });

  it('shows rows per page section when rowsPerPageOptions is provided', () => {
    render(<Pagination pagesCount={3} rowsPerPageOptions={[5, 10, 20]} />);
    expect(screen.getByText('Rows per page')).toBeInTheDocument();
  });

  it('renders custom rowsPerPageLabel', () => {
    render(
      <Pagination pagesCount={3} rowsPerPageOptions={[5, 10, 20]} rowsPerPageLabel="Wiersze" />,
    );
    expect(screen.getByText('Wiersze')).toBeInTheDocument();
  });

  it('hides rows per page section when rowsPerPageOptions is false', () => {
    render(<Pagination pagesCount={3} rowsPerPageOptions={false} />);
    expect(screen.queryByText('Rows per page')).not.toBeInTheDocument();
  });

  it('calls onChangeActivePage when page is clicked', () => {
    const onChangeActivePage = vi.fn();
    render(<Pagination pagesCount={5} onChangeActivePage={onChangeActivePage} />);

    fireEvent.click(screen.getByText('3'));
    expect(onChangeActivePage).toHaveBeenCalledWith(3);
  });

  it('does not change local page in controlled mode until parent updates activePage', () => {
    const onChangeActivePage = vi.fn();
    render(<Pagination pagesCount={5} activePage={2} onChangeActivePage={onChangeActivePage} />);

    fireEvent.click(screen.getByRole('button', { name: '3' }));

    expect(onChangeActivePage).toHaveBeenCalledWith(3);
    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: '3' })).not.toHaveAttribute('aria-current');
  });

  it('disables previous button on first page', () => {
    render(<Pagination pagesCount={5} defaultActivePage={1} />);
    expect(screen.getByLabelText('Go to previous page')).toBeDisabled();
  });

  it('disables next button on last page', () => {
    render(<Pagination pagesCount={5} defaultActivePage={5} />);
    expect(screen.getByLabelText('Go to next page')).toBeDisabled();
  });

  it('renders ellipsis for large page counts', () => {
    render(<Pagination pagesCount={10} defaultActivePage={5} />);
    expect(screen.getAllByText('...').length).toBeGreaterThan(0);
  });

  it('shows all in-between pages in overflow dropdown', async () => {
    const user = userEvent.setup();
    render(<Pagination pagesCount={10} defaultActivePage={1} maxVisiblePages={5} />);

    await user.click(screen.getByLabelText('Select page between 5 and 9'));

    expect(await screen.findByText('5')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('9')).toBeInTheDocument();
  });

  it('renders composable API with numbers', () => {
    render(
      <Pagination pagesCount={10} activePage={5} rowsPerPageOptions={[5, 10, 20]}>
        <Pagination.RowsPerPage />
        <Pagination.Numbers />
      </Pagination>,
    );

    expect(screen.getByText('Rows per page')).toBeInTheDocument();
    expect(screen.getByLabelText('Go to previous page')).toBeInTheDocument();
    expect(screen.getByLabelText('Go to next page')).toBeInTheDocument();
  });

  describe('Numbers ref', () => {
    it('forwards the ref to the numbers container', () => {
      const ref = createRef<HTMLDivElement>();
      const { container } = render(
        <Pagination pagesCount={10}>
          <Pagination.Numbers ref={ref} />
        </Pagination>,
      );
      expect(ref.current).toBe(container.querySelector('[data-slot="pagination-numbers"]'));
    });
  });

  it.each([-1, 0.5])('throws for an invalid pagesCount of %s', (pagesCount) => {
    expect(() => render(<Pagination pagesCount={pagesCount} />)).toThrow(
      'Pagination: `pagesCount` must be 0 or at least 1.',
    );
  });

  describe('Empty results', () => {
    it('hides pagination until there are pages to show', () => {
      const { rerender } = render(<Pagination pagesCount={0} />);

      expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

      rerender(<Pagination pagesCount={2} />);
      expect(screen.getByRole('button', { name: '1', current: 'page' })).toBeInTheDocument();
    });

    it('hides the rows-per-page selector too', () => {
      render(<Pagination pagesCount={0} type="overflow" rowsPerPageOptions={[10, 25]} />);

      expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
      expect(screen.queryByText('Rows per page')).not.toBeInTheDocument();
    });

    it.each([
      { type: 'numbers', PageControls: Pagination.Numbers },
      { type: 'overflow', PageControls: Pagination.Overflow },
    ])('hides composed $type controls and the rows-per-page selector', ({ PageControls }) => {
      render(
        <Pagination pagesCount={0}>
          <Pagination.RowsPerPage options={[10, 25]} />
          <PageControls />
        </Pagination>,
      );

      expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
      expect(screen.queryByText('Rows per page')).not.toBeInTheDocument();
    });

    it('opens on the default page once the pages arrive', () => {
      const { rerender } = render(<Pagination defaultActivePage={5} pagesCount={0} />);

      rerender(<Pagination defaultActivePage={5} pagesCount={20} />);

      expect(screen.getByRole('button', { name: '5', current: 'page' })).toBeInTheDocument();
    });

    it('keeps the page it showed when more pages load', () => {
      const { rerender } = render(<Pagination defaultActivePage={5} pagesCount={2} />);

      rerender(<Pagination defaultActivePage={5} pagesCount={20} />);

      expect(screen.getByRole('button', { name: '2', current: 'page' })).toBeInTheDocument();
    });

    it('keeps the page it showed when pages arrive in steps after none', () => {
      const { rerender } = render(<Pagination defaultActivePage={5} pagesCount={0} />);

      rerender(<Pagination defaultActivePage={5} pagesCount={2} />);
      rerender(<Pagination defaultActivePage={5} pagesCount={20} />);

      expect(screen.getByRole('button', { name: '2', current: 'page' })).toBeInTheDocument();
    });
  });

  describe('Keyboard', () => {
    describe('Ellipsis', () => {
      it.each([
        { key: 'Enter', input: '{Enter}' },
        { key: 'Space', input: ' ' },
      ])(
        'supports $key and arrow keys to select a hidden page from the ellipsis',
        async ({ input }) => {
          const user = userEvent.setup();

          render(<Pagination pagesCount={10} defaultActivePage={1} maxVisiblePages={5} />);

          const trigger = screen.getByRole('combobox', { name: 'Select page between 5 and 9' });
          trigger.focus();
          await user.keyboard(input);

          const fifthPageOption = screen.getByRole('option', { name: '5' });
          await waitFor(() => expect(fifthPageOption).toHaveFocus());

          await user.keyboard('{ArrowDown}');
          expect(screen.getByRole('option', { name: '6' })).toHaveFocus();
          await user.keyboard('{ArrowUp}');
          expect(fifthPageOption).toHaveFocus();
          await user.keyboard(input);

          await waitFor(() => {
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
            expect(screen.getByRole('button', { name: '5' })).toHaveAttribute(
              'aria-current',
              'page',
            );
            expect(screen.getByRole('button', { name: '5' })).toHaveFocus();
          });
        },
      );

      it('moves focus to the active page when selecting a hidden page removes the ellipsis trigger', async () => {
        const user = userEvent.setup();

        render(<Pagination pagesCount={10} defaultActivePage={1} maxVisiblePages={5} />);

        const trigger = screen.getByRole('combobox', { name: 'Select page between 5 and 9' });
        trigger.focus();
        await user.keyboard('{Enter}');
        await waitFor(() => expect(screen.getByRole('option', { name: '5' })).toHaveFocus());
        await user.keyboard('{End}');
        expect(screen.getByRole('option', { name: '9' })).toHaveFocus();
        await user.keyboard('{Enter}');

        expect(trigger).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: '9' })).toHaveAttribute('aria-current', 'page');
        await waitFor(() => expect(screen.getByRole('button', { name: '9' })).toHaveFocus());
      });

      it.each([
        { page: 5, moveFocusAway: false, expectedFocus: 'selected page' },
        { page: 9, moveFocusAway: false, expectedFocus: 'selected page' },
        { page: 9, moveFocusAway: true, expectedFocus: 'other control' },
      ])(
        'keeps focus on the $expectedFocus after a delayed update to page $page with an overridden data-slot',
        async ({ page, moveFocusAway }) => {
          const user = userEvent.setup();
          const onChangeActivePage = vi.fn();
          const content = (activePage: number) => (
            <>
              <Pagination
                pagesCount={10}
                activePage={activePage}
                onChangeActivePage={onChangeActivePage}
                maxVisiblePages={5}
              >
                <Pagination.Numbers data-slot="custom-pagination-numbers" />
              </Pagination>
              <button type="button">After pagination</button>
            </>
          );
          const { rerender } = render(content(1));

          const trigger = screen.getByRole('combobox', { name: 'Select page between 5 and 9' });
          await user.click(trigger);
          await user.click(screen.getByRole('option', { name: String(page) }));

          expect(onChangeActivePage).toHaveBeenCalledExactlyOnceWith(page);
          expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page');
          expect(screen.queryByRole('button', { name: String(page) })).not.toBeInTheDocument();
          await waitFor(() => expect(trigger).toHaveFocus());

          const after = screen.getByRole('button', { name: 'After pagination' });
          if (moveFocusAway) await user.click(after);

          rerender(content(page));

          const selectedPage = screen.getByRole('button', { name: String(page) });
          expect(selectedPage).toHaveAttribute('aria-current', 'page');
          expect(moveFocusAway ? after : selectedPage).toHaveFocus();
        },
      );

      it.each([5, 9])(
        'moves focus to page %i after pointer selection from the ellipsis',
        async (page) => {
          const user = userEvent.setup();

          render(<Pagination pagesCount={10} defaultActivePage={1} maxVisiblePages={5} />);

          const trigger = screen.getByRole('combobox', { name: 'Select page between 5 and 9' });
          await user.click(trigger);
          await user.click(screen.getByRole('option', { name: String(page) }));

          const activePage = screen.getByRole('button', { name: String(page) });
          expect(activePage).toHaveAttribute('aria-current', 'page');
          await waitFor(() => expect(activePage).toHaveFocus());
        },
      );

      it('restores focus to the ellipsis trigger on Escape without changing the page', async () => {
        const user = userEvent.setup();

        render(<Pagination pagesCount={10} defaultActivePage={1} maxVisiblePages={5} />);

        const trigger = screen.getByRole('combobox', { name: 'Select page between 5 and 9' });
        trigger.focus();
        await user.keyboard('{Enter}');
        await waitFor(() => expect(screen.getByRole('option', { name: '5' })).toHaveFocus());
        await user.keyboard('{Escape}');

        await waitFor(() => {
          expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
          expect(trigger).toHaveFocus();
        });
        expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page');
      });
    });

    describe('Overflow', () => {
      it.each([
        { key: 'Enter', input: '{Enter}' },
        { key: 'Space', input: ' ' },
      ])(
        'supports $key and arrow keys to select a page from overflow and keeps focus after selection',
        async ({ input }) => {
          const user = userEvent.setup();

          render(<Pagination pagesCount={10} defaultActivePage={1} type="overflow" />);

          const trigger = screen.getByRole('combobox');
          trigger.focus();
          await user.keyboard(input);

          await user.keyboard('{ArrowDown}');
          expect(screen.getByRole('option', { name: '2' })).toHaveFocus();
          await user.keyboard(input);

          await waitFor(() => {
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
            expect(trigger).toHaveTextContent('2');
            expect(trigger).toHaveFocus();
          });
        },
      );

      it.each([
        { key: 'Enter', input: '{Enter}', direction: 'next', startPage: 2, endPage: 3 },
        { key: 'Space', input: ' ', direction: 'next', startPage: 2, endPage: 3 },
        { key: 'Enter', input: '{Enter}', direction: 'previous', startPage: 3, endPage: 2 },
        { key: 'Space', input: ' ', direction: 'previous', startPage: 3, endPage: 2 },
      ])(
        'supports $key on the $direction button in overflow mode',
        async ({ input, direction, startPage, endPage }) => {
          const user = userEvent.setup();

          render(<Pagination type="overflow" pagesCount={5} defaultActivePage={startPage} />);

          const navigationButton = screen.getByRole('button', {
            name: direction === 'next' ? 'Next' : 'Prev',
          });
          const pageSelect = screen.getByRole('combobox');

          expect(pageSelect).toHaveTextContent(`${startPage}`);
          navigationButton.focus();
          await user.keyboard(input);

          expect(pageSelect).toHaveTextContent(`${endPage}`);
        },
      );
    });

    it.each([
      { key: 'Enter', input: '{Enter}' },
      { key: 'Space', input: ' ' },
    ])('supports $key to select a numbered page', async ({ input }) => {
      const user = userEvent.setup();

      render(<Pagination pagesCount={5} />);

      const firstPage = screen.getByRole('button', { name: '1' });
      const thirdPage = screen.getByRole('button', { name: '3' });

      expect(firstPage).toHaveAttribute('aria-current', 'page');
      thirdPage.focus();

      await user.keyboard(input);

      expect(thirdPage).toHaveAttribute('aria-current', 'page');
      expect(firstPage).not.toHaveAttribute('aria-current');
    });

    it.each([
      { key: 'Enter', input: '{Enter}' },
      { key: 'Space', input: ' ' },
    ])('supports $key to navigate to the next page', async ({ input }) => {
      const user = userEvent.setup();

      render(<Pagination pagesCount={5} defaultActivePage={1} />);

      const nextPage = screen.getByLabelText('Go to next page');
      const secondPage = screen.getByRole('button', { name: '2' });

      nextPage.focus();
      await user.keyboard(input);

      expect(secondPage).toHaveAttribute('aria-current', 'page');
    });

    it.each([
      { key: 'Enter', input: '{Enter}' },
      { key: 'Space', input: ' ' },
    ])('supports $key to navigate to the previous page', async ({ input }) => {
      const user = userEvent.setup();

      render(<Pagination pagesCount={5} defaultActivePage={2} />);

      const prevPage = screen.getByLabelText('Go to previous page');
      const firstPage = screen.getByRole('button', { name: '1' });

      prevPage.focus();
      await user.keyboard(input);

      expect(firstPage).toHaveAttribute('aria-current', 'page');
    });

    it.each([
      { key: 'Enter', input: '{Enter}', direction: 'next', startPage: 4, endPage: 5 },
      { key: 'Enter', input: '{Enter}', direction: 'previous', startPage: 2, endPage: 1 },
      { key: 'Space', input: ' ', direction: 'next', startPage: 4, endPage: 5 },
      { key: 'Space', input: ' ', direction: 'previous', startPage: 2, endPage: 1 },
    ] as const)(
      'supports Tab navigation after $key disables the $direction button',
      async ({ input, direction, startPage, endPage }) => {
        const user = userEvent.setup();

        render(<Pagination pagesCount={5} defaultActivePage={startPage} />);

        const navigationButton = screen.getByLabelText(`Go to ${direction} page`);
        const activePageButton = screen.getByRole('button', { name: `${endPage}` });

        navigationButton.focus();
        await user.keyboard(input);

        expect(activePageButton).toHaveAttribute('aria-current', 'page');
        expect(navigationButton).toBeDisabled();

        await user.tab({ shift: direction === 'next' });

        expect(activePageButton).toHaveFocus();
      },
    );

    it('supports Tab and Shift+Tab to move between controls and leave pagination', async () => {
      const user = userEvent.setup();

      render(
        <>
          <button type="button">Before pagination</button>
          <Pagination pagesCount={3} defaultActivePage={2} />
          <button type="button">After pagination</button>
        </>,
      );

      const before = screen.getByRole('button', { name: 'Before pagination' });
      const after = screen.getByRole('button', { name: 'After pagination' });
      const controls = [
        screen.getByRole('button', { name: 'Go to previous page' }),
        screen.getByRole('button', { name: '1' }),
        screen.getByRole('button', { name: '2' }),
        screen.getByRole('button', { name: '3' }),
        screen.getByRole('button', { name: 'Go to next page' }),
      ];

      await user.tab();
      expect(before).toHaveFocus();

      for (const control of [...controls, after]) {
        await user.tab();
        expect(control).toHaveFocus();
      }

      for (const control of [...controls].reverse().concat(before)) {
        await user.tab({ shift: true });
        expect(control).toHaveFocus();
      }
    });
  });
});

describe('Pagination Snapshots', () => {
  it('matches snapshot for numbers type', () => {
    const { container } = render(<Pagination pagesCount={10} defaultActivePage={4} />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot for overflow type', () => {
    const { container } = render(
      <Pagination pagesCount={10} defaultActivePage={4} type="overflow" />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot with rows per page', () => {
    const { container } = render(
      <Pagination
        pagesCount={10}
        defaultActivePage={4}
        rowsPerPageOptions={[5, 10, 20]}
        defaultItemsPerPage={10}
      />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('matches snapshot for composable API', () => {
    const { container } = render(
      <Pagination pagesCount={10} activePage={5} rowsPerPageOptions={[5, 10, 20]}>
        <Pagination.RowsPerPage />
        <Pagination.Numbers />
      </Pagination>,
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});

describe('data-slot', () => {
  it('marks each part with data-slot', () => {
    const { container } = render(
      <>
        <Pagination pagesCount={20} defaultActivePage={10} rowsPerPageOptions={[10, 25]}>
          <Pagination.RowsPerPage />
          <Pagination.Numbers />
        </Pagination>
        <Pagination pagesCount={20}>
          <Pagination.Overflow />
        </Pagination>
      </>,
    );

    const navigations = screen.getAllByRole('navigation');
    expect(navigations.map((nav) => nav.getAttribute('data-slot'))).toEqual([
      'pagination',
      'pagination',
    ]);
    expect(container.querySelector('[data-slot="pagination-rows-per-page"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="pagination-numbers"]')).toBeInTheDocument();
    expect(container.querySelectorAll('li[data-slot="pagination-numbers-item"]').length).toBe(7);
    expect(container.querySelector('[data-slot="pagination-overflow"]')).toBeInTheDocument();
  });
});

describe('Overflow accessible names', () => {
  it('names the prev and next buttons by their visible text', () => {
    render(<Pagination pagesCount={5} defaultActivePage={2} type="overflow" />);

    expect(screen.getByRole('button', { name: 'Prev' })).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('button', { name: 'Next' })).not.toHaveAttribute('aria-label');
  });

  it('falls back to the aria labels when the visible labels are empty', () => {
    render(<Pagination pagesCount={5} type="overflow" prevLabel="" nextLabel="" />);

    expect(screen.getByRole('button', { name: 'Go to previous page' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go to next page' })).toBeInTheDocument();
  });
});

type RouterLinkProps = ComponentProps<'a'> & {
  href: string;
  navigate: (href: string) => void;
};

const RouterLink = ({ ref, href, navigate, onClick, children, ...props }: RouterLinkProps) => {
  return (
    <a
      {...props}
      href={href}
      ref={ref}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.metaKey || event.ctrlKey) return;
        event.preventDefault();
        navigate(href);
      }}
    >
      {children}
    </a>
  );
};

function LinkBar({
  initialPage = 1,
  pagesCount = 10,
  jumpTo,
}: {
  initialPage?: number;
  pagesCount?: number;
  jumpTo?: number;
}) {
  const [page, setPage] = useState(initialPage);
  const navigate = (href: string) => setPage(Number(new URLSearchParams(href).get('page')));
  const link = (target: number) => <RouterLink href={`?page=${target}`} navigate={navigate} />;

  return (
    <>
      {jumpTo !== undefined && (
        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.blur();
            setPage(jumpTo);
          }}
        >
          Jump to page {jumpTo}
        </button>
      )}
      <Pagination activePage={page} pagesCount={pagesCount}>
        <Pagination.Pages>
          <Pagination.Previous asChild>{link(page - 1)}</Pagination.Previous>
          {getPaginationRange(page, pagesCount, 5).map((item) =>
            item.type === 'page' ? (
              <Pagination.Link key={item.page} page={item.page} asChild>
                {link(item.page)}
              </Pagination.Link>
            ) : (
              <Pagination.Ellipsis key={item.key} pages={item.pages}>
                {item.pages.map((hiddenPage) => (
                  <Pagination.MenuItem key={hiddenPage} page={hiddenPage} asChild>
                    {link(hiddenPage)}
                  </Pagination.MenuItem>
                ))}
              </Pagination.Ellipsis>
            ),
          )}
          <Pagination.Next asChild>{link(page + 1)}</Pagination.Next>
        </Pagination.Pages>
      </Pagination>
    </>
  );
}

function OverflowLinkBar({
  initialPage = 1,
  pagesCount = 5,
}: {
  initialPage?: number;
  pagesCount?: number;
}) {
  const [page, setPage] = useState(initialPage);
  const navigate = (href: string) => setPage(Number(new URLSearchParams(href).get('page')));
  const link = (target: number) => <RouterLink href={`?page=${target}`} navigate={navigate} />;

  return (
    <Pagination type="overflow" activePage={page} pagesCount={pagesCount}>
      <Pagination.Pages>
        <Pagination.Previous asChild>{link(page - 1)}</Pagination.Previous>
        <Pagination.PageMenu>
          {Array.from({ length: pagesCount }, (_, index) => index + 1).map((menuPage) => (
            <Pagination.MenuItem key={menuPage} page={menuPage} asChild>
              {link(menuPage)}
            </Pagination.MenuItem>
          ))}
        </Pagination.PageMenu>
        <Pagination.Next asChild>{link(page + 1)}</Pagination.Next>
      </Pagination.Pages>
    </Pagination>
  );
}

describe('Page links', () => {
  it('renders page links and marks the current page', () => {
    render(<LinkBar initialPage={3} pagesCount={5} />);

    expect(screen.getByRole('link', { name: '3', current: 'page' })).toHaveAttribute(
      'href',
      '?page=3',
    );
    expect(screen.getByRole('link', { name: '4' })).not.toHaveAttribute('aria-current');
  });

  it('renders previous and next as links to the neighbouring pages', () => {
    render(<LinkBar initialPage={3} pagesCount={5} />);

    expect(screen.getByRole('link', { name: 'Go to previous page' })).toHaveAttribute(
      'href',
      '?page=2',
    );
    expect(screen.getByRole('link', { name: 'Go to next page' })).toHaveAttribute(
      'href',
      '?page=4',
    );
  });

  it.each([
    { page: 1, name: 'Go to previous page' },
    { page: 5, name: 'Go to next page' },
  ])('turns the $name control into a disabled button on page $page', ({ page, name }) => {
    render(<LinkBar initialPage={page} pagesCount={5} />);

    expect(screen.queryByRole('link', { name })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name })).toBeDisabled();
  });

  it('navigates through the router link', async () => {
    const user = userEvent.setup();
    render(<LinkBar initialPage={1} pagesCount={5} />);

    await user.click(screen.getByRole('link', { name: '2' }));

    expect(screen.getByRole('link', { name: '2', current: 'page' })).toBeInTheDocument();
  });

  it('lists the hidden pages of an ellipsis as links', async () => {
    const user = userEvent.setup();
    render(<LinkBar />);

    await user.click(screen.getByRole('button', { name: 'Select page between 5 and 9' }));

    const items = await screen.findAllByRole('menuitem');
    expect(items.map((item) => item.textContent)).toEqual(['5', '6', '7', '8', '9']);
    expect(items[0]).toHaveAttribute('href', '?page=5');
  });

  it('moves focus to the chosen page when selecting it from the ellipsis removes the trigger', async () => {
    const user = userEvent.setup();
    render(<LinkBar />);

    const trigger = screen.getByRole('button', { name: 'Select page between 5 and 9' });
    trigger.focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: '5' })).toHaveFocus());
    await user.keyboard('{End}');
    expect(screen.getByRole('menuitem', { name: '9' })).toHaveFocus();
    await user.keyboard('{Enter}');

    await waitFor(() => {
      expect(trigger).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: '9', current: 'page' })).toHaveFocus();
    });
  });

  it('restores focus to the ellipsis trigger on Escape without navigating', async () => {
    const user = userEvent.setup();
    render(<LinkBar />);

    const trigger = screen.getByRole('button', { name: 'Select page between 5 and 9' });
    trigger.focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: '5' })).toHaveFocus());
    await user.keyboard('{Escape}');

    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.getByRole('link', { name: '1', current: 'page' })).toBeInTheDocument();
  });

  it('renders a plain anchor without asChild', () => {
    render(
      <Pagination activePage={1} pagesCount={3}>
        <Pagination.Pages>
          <Pagination.Link page={2} href="?page=2" />
        </Pagination.Pages>
      </Pagination>,
    );

    expect(screen.getByRole('link', { name: '2' })).toHaveAttribute('href', '?page=2');
  });

  it('uses an explicit accessible name for the ellipsis', () => {
    render(
      <Pagination activePage={1} pagesCount={10}>
        <Pagination.Pages>
          <Pagination.Ellipsis pages={[5, 6]} aria-label="Strony 5–6" />
        </Pagination.Pages>
      </Pagination>,
    );

    expect(screen.getByRole('button', { name: 'Strony 5–6' })).toBeInTheDocument();
  });

  it('hides page links at zero pages', () => {
    render(
      <Pagination pagesCount={0} rowsPerPageOptions={[10, 25]}>
        <Pagination.RowsPerPage />
        <Pagination.Pages>
          <Pagination.Link page={1} href="?page=1" />
        </Pagination.Pages>
      </Pagination>,
    );

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('throws when a page link is used outside Pagination.Pages', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() =>
      render(
        <Pagination pagesCount={3}>
          <Pagination.Link page={1} href="?page=1" />
        </Pagination>,
      ),
    ).toThrow('usePaginationPagesContext must be used within a <Pagination.Pages>');
  });

  it('passes rest props and className to the link element', () => {
    render(
      <Pagination activePage={1} pagesCount={3}>
        <Pagination.Pages data-track="pages" aria-describedby="results">
          <Pagination.Link page={2} href="?page=2" data-track="page" className="custom-link" />
        </Pagination.Pages>
      </Pagination>,
    );

    const link = screen.getByRole('link', { name: '2' });
    expect(link).toHaveAttribute('data-track', 'page');
    expect(link).toHaveClass('custom-link');
    expect(screen.getByRole('list')).toHaveAttribute('data-track', 'pages');
    expect(screen.getByRole('list')).toHaveAttribute('aria-describedby', 'results');
  });

  it('marks each link part with data-slot', async () => {
    const user = userEvent.setup();
    const { container } = render(<LinkBar initialPage={2} />);

    await user.click(screen.getByRole('button', { name: 'Select page between 5 and 9' }));
    await screen.findAllByRole('menuitem');

    expect(container.querySelector('[data-slot="pagination-pages"]')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="pagination-link"]')).toHaveLength(5);
    expect(container.querySelector('[data-slot="pagination-previous"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="pagination-next"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="pagination-ellipsis"]')).toBeInTheDocument();
    expect(document.querySelectorAll('[data-slot="pagination-menu-item"]')).toHaveLength(5);
  });

  it('matches snapshot for page links', () => {
    const { container } = render(<LinkBar initialPage={5} />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('passes ref to each part element', () => {
    const pagesRef = createRef<HTMLUListElement>();
    const linkRef = createRef<HTMLAnchorElement>();
    const previousRef = createRef<HTMLAnchorElement>();
    const nextRef = createRef<HTMLAnchorElement>();
    const ellipsisRef = createRef<HTMLLIElement>();
    render(
      <Pagination activePage={2} pagesCount={10}>
        <Pagination.Pages ref={pagesRef}>
          <Pagination.Previous ref={previousRef} href="?page=1" />
          <Pagination.Link ref={linkRef} page={2} href="?page=2" />
          <Pagination.Ellipsis ref={ellipsisRef} pages={[3, 4]}>
            <Pagination.MenuItem page={3} href="?page=3" />
          </Pagination.Ellipsis>
          <Pagination.Next ref={nextRef} href="?page=3" />
        </Pagination.Pages>
      </Pagination>,
    );

    expect(pagesRef.current).toHaveAttribute('data-slot', 'pagination-pages');
    expect(linkRef.current).toHaveAttribute('data-slot', 'pagination-link');
    expect(previousRef.current).toHaveAttribute('data-slot', 'pagination-previous');
    expect(nextRef.current).toHaveAttribute('data-slot', 'pagination-next');
    expect(ellipsisRef.current).toHaveAttribute('data-slot', 'pagination-ellipsis');
  });

  it('renders labelled previous and next links in the overflow layout', () => {
    render(<OverflowLinkBar initialPage={3} />);

    expect(screen.getByRole('link', { name: 'Prev' })).toHaveAttribute('href', '?page=2');
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute('href', '?page=4');
  });

  it('turns the overflow step links into disabled buttons at the ends', () => {
    const { unmount } = render(<OverflowLinkBar initialPage={1} />);
    expect(screen.getByRole('button', { name: 'Prev' })).toBeDisabled();
    unmount();

    render(<OverflowLinkBar initialPage={5} />);
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('names the page menu button by the active page and the page count', () => {
    render(<OverflowLinkBar initialPage={3} />);

    expect(screen.getByRole('button', { name: '3 of 5' })).toHaveAttribute('aria-haspopup', 'menu');
  });

  it('lists every page in the page menu and marks the active one', async () => {
    const user = userEvent.setup();
    render(<OverflowLinkBar initialPage={3} />);

    await user.click(screen.getByRole('button', { name: '3 of 5' }));

    const items = await screen.findAllByRole('menuitem');
    expect(items.map((item) => item.textContent)).toEqual(['1', '2', '3', '4', '5']);
    expect(items[2]).toHaveAttribute('aria-current', 'page');
    expect(items[3]).not.toHaveAttribute('aria-current');
  });

  it('navigates from the page menu by keyboard and returns focus to its button', async () => {
    const user = userEvent.setup();
    render(<OverflowLinkBar initialPage={3} />);

    screen.getByRole('button', { name: '3 of 5' }).focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: '3' })).toHaveFocus());
    await user.keyboard('{End}{Enter}');

    const trigger = screen.getByRole('button', { name: '5 of 5' });
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('passes ref and rest props to the page menu element', () => {
    const ref = createRef<HTMLLIElement>();
    render(
      <Pagination type="overflow" activePage={1} pagesCount={3}>
        <Pagination.Pages>
          <Pagination.PageMenu ref={ref} data-track="page-menu" className="custom-menu" />
        </Pagination.Pages>
      </Pagination>,
    );

    expect(ref.current).toHaveAttribute('data-slot', 'pagination-page-menu');
    expect(ref.current).toHaveAttribute('data-track', 'page-menu');
    expect(ref.current).toHaveClass('custom-menu');
  });

  it('matches snapshot for overflow page links', () => {
    const { container } = render(<OverflowLinkBar initialPage={3} />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it.each(['numbers', 'overflow'] as const)(
    'keeps caller props and ref on the disabled %s previous control',
    (type) => {
      const ref = createRef<HTMLAnchorElement | HTMLButtonElement>();
      render(
        <Pagination type={type} activePage={1} pagesCount={3}>
          <Pagination.Pages>
            <Pagination.Previous
              ref={ref}
              href="?page=0"
              target="_blank"
              id="previous-page"
              aria-describedby="results"
              data-track="previous"
            />
          </Pagination.Pages>
        </Pagination>,
      );

      const button = screen.getByRole('button', {
        name: type === 'numbers' ? 'Go to previous page' : 'Prev',
      });
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute('id', 'previous-page');
      expect(button).toHaveAttribute('aria-describedby', 'results');
      expect(button).toHaveAttribute('data-track', 'previous');
      expect(button).not.toHaveAttribute('href');
      expect(button).not.toHaveAttribute('target');
      expect(ref.current).toBe(button);
    },
  );

  it('opens the page menu on the current page', async () => {
    const user = userEvent.setup();
    render(<OverflowLinkBar initialPage={15} pagesCount={20} />);

    await user.click(screen.getByRole('button', { name: '15 of 20' }));

    await waitFor(() => expect(screen.getByRole('menuitem', { name: '15' })).toHaveFocus());
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: '16' })).toHaveFocus();
  });

  it('marks page 1 as current when the page is not a number', () => {
    render(<LinkBar initialPage={Number('abc')} pagesCount={5} />);

    expect(screen.getByRole('link', { name: '1', current: 'page' })).toBeInTheDocument();
  });

  it("doesn't move focus back to the current page when the pointer leaves a page", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<OverflowLinkBar initialPage={15} pagesCount={20} />);
    await user.click(screen.getByRole('button', { name: '15 of 20' }));
    await waitFor(() => expect(screen.getByRole('menuitem', { name: '15' })).toHaveFocus());

    const otherPage = screen.getByRole('menuitem', { name: '3' });
    await user.hover(otherPage);
    expect(otherPage).toHaveFocus();
    await user.unhover(otherPage);

    expect(screen.getByRole('menuitem', { name: '15' })).not.toHaveFocus();
  });

  it("doesn't move focus to a page later after it was opened in a new tab", async () => {
    const user = userEvent.setup();
    render(<LinkBar jumpTo={7} />);

    await user.click(screen.getByRole('button', { name: 'Select page between 5 and 9' }));
    const newTabPage = await screen.findByRole('menuitem', { name: '7' });
    await user.keyboard('{Control>}');
    await user.click(newTabPage);
    await user.keyboard('{/Control}');
    expect(screen.getByRole('link', { name: '1', current: 'page' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Jump to page 7' }));

    expect(screen.getByRole('link', { name: '7', current: 'page' })).not.toHaveFocus();
  });
});
