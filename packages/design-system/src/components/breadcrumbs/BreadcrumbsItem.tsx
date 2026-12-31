import { Slot } from '@radix-ui/react-slot';
import type * as React from 'react';
import { cn } from 'src/lib/utils';

import { useDefaultMotion } from '../../motion/MotionProvider';
import { useBreadcrumbsEntry } from './Breadcrumbs.context';
import { currentPageProps } from './Breadcrumbs.logic';
import type { BreadcrumbsItemProps } from './Breadcrumbs.types';
import {
  breadcrumbsItemLabelInsetClassName,
  breadcrumbsItemMotionVariants,
} from './Breadcrumbs.variants';

const BreadcrumbsItem = ({
  ref,
  children,
  className,
  asChild = false,
  defaultMotion,
  ...itemProps
}: BreadcrumbsItemProps) => {
  const entry = useBreadcrumbsEntry();
  const popup = itemProps['aria-haspopup'];
  const opensPopup = Boolean(popup) && popup !== 'false';
  const props = entry?.isCurrent
    ? {
        ...itemProps,
        'aria-current': currentPageProps['aria-current'],
        'aria-disabled': itemProps['aria-disabled'] ?? !opensPopup,
      }
    : itemProps;
  const isDisabled = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const motion = useDefaultMotion(defaultMotion);
  const composedItemClassName = cn(
    'outline-ws-dynamic-primary-strong-default typography-caption-md h-ws-forms-sm min-h-ws-forms-sm rounded-ws-control-lg bg-ws-dynamic-secondary-alpha-default text-ws-static-subtle gap-ws-3 px-ws-5 flex items-center',
    isDisabled
      ? 'text-ws-static-base wds-disabled'
      : 'focus-visible:wds-focus-visible hover:bg-ws-dynamic-secondary-alpha-hover focus-visible:bg-ws-dynamic-secondary-alpha-hover active:bg-ws-dynamic-secondary-alpha-pressed cursor-pointer',
    !asChild && breadcrumbsItemLabelInsetClassName,
    breadcrumbsItemMotionVariants({ enabled: motion }),
    className,
  );

  const compProps = {
    'data-slot': 'breadcrumbs-item',
    className: composedItemClassName,
    ...props,
    tabIndex: isDisabled ? -1 : (props.tabIndex ?? 0),
  };

  const item = asChild ? (
    <Slot ref={ref as React.Ref<HTMLElement>} {...compProps}>
      {children}
    </Slot>
  ) : (
    <button ref={ref} type="button" {...compProps}>
      {children}
    </button>
  );

  return entry ? <li>{item}</li> : item;
};

BreadcrumbsItem.displayName = 'Breadcrumbs.Item';

export { BreadcrumbsItem };
