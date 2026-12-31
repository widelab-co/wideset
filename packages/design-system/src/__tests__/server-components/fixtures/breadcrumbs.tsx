import { Breadcrumbs, BreadcrumbsDivider, BreadcrumbsItem } from '@wideset/react';

const CurrentPage = () => <BreadcrumbsItem>Wideset</BreadcrumbsItem>;

export default function BreadcrumbsOwnDivider() {
  return (
    <Breadcrumbs>
      <BreadcrumbsItem>Projects</BreadcrumbsItem>
      <BreadcrumbsDivider>/</BreadcrumbsDivider>
      <CurrentPage />
    </Breadcrumbs>
  );
}
