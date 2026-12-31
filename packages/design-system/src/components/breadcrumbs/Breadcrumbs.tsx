import { omitUndefined } from 'src/lib/omitUndefined';

import { separateBreadcrumbsItems } from './Breadcrumbs.logic';
import type { BreadcrumbsProps, BreadcrumbsWithSubComponents } from './Breadcrumbs.types';
import { BreadcrumbsDivider } from './BreadcrumbsDivider';
import { BreadcrumbsItem } from './BreadcrumbsItem';

const Breadcrumbs = (({ ref, children, className, separator, ...props }: BreadcrumbsProps) => (
  <nav
    ref={ref}
    data-slot="breadcrumbs"
    aria-label="Breadcrumb"
    className={className}
    {...omitUndefined(props)}
  >
    <ol className="group gap-ws-3 m-0 flex list-none flex-nowrap items-center p-0">
      {separateBreadcrumbsItems(children, separator)}
    </ol>
  </nav>
)) as BreadcrumbsWithSubComponents;

Breadcrumbs.displayName = 'Breadcrumbs';
Breadcrumbs.Item = BreadcrumbsItem;
Breadcrumbs.Divider = BreadcrumbsDivider;

export { Breadcrumbs };
