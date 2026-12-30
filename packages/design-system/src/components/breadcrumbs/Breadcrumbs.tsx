import { separateBreadcrumbsItems } from './Breadcrumbs.logic';
import type { BreadcrumbsProps, BreadcrumbsWithSubComponents } from './Breadcrumbs.types';
import { breadcrumbsListClassName } from './Breadcrumbs.variants';
import { BreadcrumbsDivider } from './BreadcrumbsDivider';
import { BreadcrumbsItem } from './BreadcrumbsItem';

const Breadcrumbs = (({ ref, children, className, separator, ...props }: BreadcrumbsProps) => (
  <nav ref={ref} data-slot="breadcrumbs" aria-label="Breadcrumb" className={className} {...props}>
    <ol className={breadcrumbsListClassName}>{separateBreadcrumbsItems(children, separator)}</ol>
  </nav>
)) as BreadcrumbsWithSubComponents;

Breadcrumbs.displayName = 'Breadcrumbs';
Breadcrumbs.Item = BreadcrumbsItem;
Breadcrumbs.Divider = BreadcrumbsDivider;

export { Breadcrumbs };
