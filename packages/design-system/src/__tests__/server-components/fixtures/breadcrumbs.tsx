import { Breadcrumbs, BreadcrumbsDivider, BreadcrumbsItem } from '@wideset/react';

export default function BreadcrumbsOwnDivider() {
  return (
    <Breadcrumbs>
      <BreadcrumbsItem>Projects</BreadcrumbsItem>
      <BreadcrumbsDivider>/</BreadcrumbsDivider>
      <BreadcrumbsItem>Wideset</BreadcrumbsItem>
    </Breadcrumbs>
  );
}
