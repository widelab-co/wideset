import type { PaginationPreviousProps } from './Pagination.types';
import { PaginationStepLink } from './PaginationStepLink';

const PaginationPrevious = (props: PaginationPreviousProps) => (
  <PaginationStepLink direction="previous" {...props} />
);

PaginationPrevious.displayName = 'Pagination.Previous';

export { PaginationPrevious };
