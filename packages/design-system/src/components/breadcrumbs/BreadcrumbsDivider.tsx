import { omitUndefined } from 'src/lib/omitUndefined';
import { cn } from 'src/lib/utils';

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
  if (!separator && !children) return null;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(breadcrumbsDividerVariants({ separator }), className)}
      data-slot="breadcrumbs-divider"
      {...omitUndefined(props)}
    >
      {children ?? (separator ? breadcrumbsDividersByType[separator] : null)}
    </div>
  );
};

BreadcrumbsDivider.displayName = 'Breadcrumbs.Divider';

export { BreadcrumbsDivider };
