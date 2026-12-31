import { cn } from 'src/lib/utils';

import { useBreadcrumbsEntry } from './Breadcrumbs.context';
import { breadcrumbsDividersByType } from './Breadcrumbs.logic';
import type { BreadcrumbsDividerProps } from './Breadcrumbs.types';
import { breadcrumbsDividerVariants } from './Breadcrumbs.variants';

const BreadcrumbsDivider = ({
  ref,
  className,
  separator,
  children,
  ...props
}: BreadcrumbsDividerProps) => {
  const entry = useBreadcrumbsEntry();

  if (!separator && !children) return null;

  const divider = (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(breadcrumbsDividerVariants({ separator }), className)}
      data-slot="breadcrumbs-divider"
      {...props}
    >
      {children ?? (separator ? breadcrumbsDividersByType[separator] : null)}
    </div>
  );

  return entry ? <li aria-hidden="true">{divider}</li> : divider;
};

BreadcrumbsDivider.displayName = 'Breadcrumbs.Divider';

export { BreadcrumbsDivider };
