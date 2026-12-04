/**
 * Components that still render differently when their parts come from a Server Component or
 * from a component of the consumer's own, with the examples and fixtures that show it.
 * server-components.test.tsx fails when a listed file renders the same every way, so the list
 * only shrinks. The docs' Next.js section (apps/docs installation.mdx) names the same components.
 */
export const knownFailures: Record<string, string[]> = {
  Breadcrumbs: ['__tests__/server-components/fixtures/breadcrumbs.tsx'],
  ComboBox: ['__tests__/server-components/fixtures/combo-box.tsx'],
  FileItem: [
    'components/file-upload/examples/file-item/default.tsx',
    'components/file-upload/examples/file-item/states.tsx',
    'components/file-upload/examples/file-item/thumbnails.tsx',
    'components/file-upload/examples/file-item/variants.tsx',
  ],
  InlineAlert: ['__tests__/server-components/fixtures/inline-alert.tsx'],
  MultiSelect: ['__tests__/server-components/fixtures/multi-select.tsx'],
  ProgressStepper: ['__tests__/server-components/fixtures/progress-stepper.tsx'],
  SegmentedControl: ['__tests__/server-components/fixtures/segmented-control.tsx'],
  Select: ['__tests__/server-components/fixtures/select.tsx'],
  Sidebar: ['__tests__/server-components/fixtures/sidebar.tsx'],
  Switch: ['__tests__/server-components/fixtures/switch.tsx'],
  SystemAlert: ['__tests__/server-components/fixtures/system-alert.tsx'],
  TextInput: [
    'components/text-input/examples/text-input/affixes.tsx',
    'components/text-input/examples/text-input/search.tsx',
    'components/text-input/examples/text-input/states.tsx',
  ],
  Toast: [
    'components/toast/examples/toast/default.tsx',
    'components/toast/examples/toast/statuses.tsx',
    'components/toast/examples/toast/variants.tsx',
  ],
};
