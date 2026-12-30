import { RiArrowRightSLine } from '@remixicon/react';
import React from 'react';

import { BreadcrumbsEntryContext } from './Breadcrumbs.context';
import type { BreadcrumbsProps } from './Breadcrumbs.types';
import { BreadcrumbsDivider } from './BreadcrumbsDivider';

export const breadcrumbsDividersByType = {
  slash: <span aria-hidden="true">/</span>,
  arrow: <RiArrowRightSLine aria-hidden="true" focusable="false" />,
};

const flattenBreadcrumbsItems = (
  children: React.ReactNode,
  parentKeys: React.Key[] = [],
): { node: React.ReactNode; key: string }[] =>
  React.Children.toArray(children).flatMap((node, index) => {
    const element = React.isValidElement<{ children?: React.ReactNode }>(node) ? node : undefined;
    const keys = [...parentKeys, element?.key ?? index];

    if (element?.type === React.Fragment) {
      return flattenBreadcrumbsItems(element.props.children, keys);
    }

    return [{ node, key: JSON.stringify(keys) }];
  });

export const currentPageProps = { 'aria-current': 'page', 'aria-disabled': true } as const;

const CURRENT_ENTRY = { isCurrent: true };
const OTHER_ENTRY = { isCurrent: false };

const renderEntry = (node: React.ReactNode, isCurrent: boolean) => {
  if (!React.isValidElement(node)) {
    return <li aria-current={isCurrent ? 'page' : undefined}>{node}</li>;
  }

  if (typeof node.type === 'string') {
    const tag = isCurrent ? React.cloneElement(node, currentPageProps) : node;
    return node.type === 'li' ? tag : <li>{tag}</li>;
  }

  return (
    <BreadcrumbsEntryContext value={isCurrent ? CURRENT_ENTRY : OTHER_ENTRY}>
      {node}
    </BreadcrumbsEntryContext>
  );
};

export const separateBreadcrumbsItems = (
  children: React.ReactNode,
  separatorType?: BreadcrumbsProps['separator'],
) => {
  const items = flattenBreadcrumbsItems(children);

  return items.map(({ node, key }, index) => {
    const isLast = index === items.length - 1;

    return (
      <React.Fragment key={key}>
        {renderEntry(node, isLast)}
        {!isLast && separatorType && (
          <BreadcrumbsEntryContext value={OTHER_ENTRY}>
            <BreadcrumbsDivider separator={separatorType} />
          </BreadcrumbsEntryContext>
        )}
      </React.Fragment>
    );
  });
};
