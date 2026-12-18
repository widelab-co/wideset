import type { PaginationNextProps } from './Pagination.types';
import { PaginationStepLink } from './PaginationStepLink';

const PaginationNext = (props: PaginationNextProps) => (
  <PaginationStepLink direction="next" {...props} />
);

PaginationNext.displayName = 'Pagination.Next';

export { PaginationNext };
