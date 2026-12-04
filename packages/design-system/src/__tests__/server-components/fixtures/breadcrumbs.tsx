import { Breadcrumbs } from '@wideset/react';

export default function BreadcrumbsOwnDivider() {
  return (
    <Breadcrumbs>
      <Breadcrumbs.Item>Projects</Breadcrumbs.Item>
      <Breadcrumbs.Divider>/</Breadcrumbs.Divider>
      <Breadcrumbs.Item>Wideset</Breadcrumbs.Item>
    </Breadcrumbs>
  );
}
