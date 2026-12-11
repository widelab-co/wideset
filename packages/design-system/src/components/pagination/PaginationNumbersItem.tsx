import { type Ref, useRef } from 'react';
import { Button } from 'src/components/button/Button';
import { ListItem } from 'src/components/list-item/ListItem';
import { Select } from 'src/components/select/Select';
import { cn } from 'src/lib/utils';

import { buttonVariants } from '../button/Button.variants';
import { usePaginationContext } from './Pagination.context';

type PaginationNumbersItemProps = {
  page: number;
  previousPage?: number;
  isActive: boolean;
  onChange: (value: number) => void;
  pageButtonRef: Ref<HTMLButtonElement>;
  onEllipsisClose: (event: Event, selectedPage: number) => void;
  buttonSizeClassName: string;
  defaultMotion: boolean;
};

const PaginationNumbersItem = ({
  page,
  previousPage,
  isActive,
  onChange,
  pageButtonRef,
  onEllipsisClose,
  buttonSizeClassName,
  defaultMotion,
}: PaginationNumbersItemProps) => {
  const { getPageHref, selectPageAriaLabel, ellipsisPlaceholder } = usePaginationContext();
  const pageHref = getPageHref?.(page);
  const selectedPageRef = useRef<number | null>(null);
  const previousOrCurrentPage = previousPage ?? page;
  const gap = page - previousOrCurrentPage;
  const inBetweenPageOptions =
    gap > 1
      ? Array.from({ length: gap - 1 }, (_, index) => {
          const value = previousOrCurrentPage + index + 1;

          return {
            label: `${value}`,
            value: `${value}`,
          };
        })
      : [];

  return (
    <li data-slot="pagination-numbers-item" className="gap-ws-5 flex">
      {inBetweenPageOptions.length > 0 && (
        <Select
          value=""
          onValueChange={(value) => {
            const selectedPage = Number(value);
            if (!getPageHref) selectedPageRef.current = selectedPage;
            onChange(selectedPage);
          }}
          defaultMotion={defaultMotion}
        >
          <Select.Trigger
            aria-label={selectPageAriaLabel(previousOrCurrentPage + 1, page - 1)}
            size="sm"
            hideArrow
            className={cn(
              buttonVariants({ preset: 'ghost', size: 'sm', variant: 'secondary' }),
              buttonSizeClassName,
              'flex items-center justify-center border-0 shadow-none',
              'data-[placeholder]:text-ws-dynamic-secondary-default',
              'hover:data-[placeholder]:text-ws-dynamic-secondary-hover',
              'active:data-[placeholder]:text-ws-dynamic-secondary-pressed',
              'data-[state=open]:bg-ws-dynamic-secondary-alpha-pressed',
              'data-[state=open]:data-[placeholder]:text-ws-dynamic-secondary-pressed',
              'focus-visible:outline-solid focus-visible:not-active:shadow-none',
            )}
          >
            {ellipsisPlaceholder}
          </Select.Trigger>
          <Select.Content
            align="center"
            className="w-[98px]!"
            onCloseAutoFocus={(event) => {
              const selectedPage = selectedPageRef.current;
              selectedPageRef.current = null;

              if (selectedPage !== null) {
                onEllipsisClose(event, selectedPage);
              }
            }}
          >
            {inBetweenPageOptions.map((option) => (
              <Select.Option key={option.value} value={option.value} textValue={option.label}>
                <ListItem.Label>{option.label}</ListItem.Label>
              </Select.Option>
            ))}
          </Select.Content>
        </Select>
      )}
      <Button
        ref={pageHref === undefined ? pageButtonRef : undefined}
        aria-current={isActive ? 'page' : undefined}
        preset={isActive ? 'filled' : 'ghost'}
        size="sm"
        variant="secondary"
        defaultMotion={defaultMotion}
        asChild={pageHref !== undefined}
        onClick={pageHref === undefined ? () => onChange(page) : undefined}
        className={buttonSizeClassName}
      >
        {pageHref === undefined ? (
          page
        ) : (
          <a href={pageHref}>
            <span className="px-ws-2">{page}</span>
          </a>
        )}
      </Button>
    </li>
  );
};

export { PaginationNumbersItem };
