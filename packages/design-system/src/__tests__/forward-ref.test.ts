import { describe, expect, it } from 'vitest';

import * as lib from '../index';

/*
  A public component that renders an element forwards its ref (React.forwardRef). React 19 passes
  `ref` as a plain prop, so a plain function component seems to work there, but:
  - React 18, which the peer range still allows, drops the ref. An `asChild` parent (a toolbar
    item, a tooltip or popover trigger) cannot register or focus the element.
  - On React 19 the outer ref arrives in `...props`. Spread after the component's own `ref`, it
    replaces that ref, and whatever the component does with it (focus after clear, keyboard
    handling) silently stops.
  The fix is forwardRef, the component's own ref merged with useComposedRefs, and the merged ref
  written after `{...props}`.
*/

// Render no element of their own: a Radix root, a portal, a provider, or a slot that returns its
// children. There is nothing to forward a ref to.
const NO_ELEMENT = new Set([
  'DropdownMenu',
  'DropdownMenuPortal',
  'DropdownMenuSub',
  'InlineAlertMessage',
  'InlineAlertTitle',
  'Modal',
  'MotionProvider',
  'Popup',
  'SidebarCollapsed',
  'SidebarExpanded',
  'Sidepanel',
  'StatusModal',
  'SystemAlertMessage',
  'ToastMessage',
  'ToastProvider',
  'Tooltip',
  'TooltipPortal',
]);

// Known debt (2026-11-30): render an element but are not forwardRef yet. Remove a name once it is
// fixed; never add one.
const NOT_YET_FORWARDING = new Set([
  'AccordionIcon',
  'ActionTile',
  'AvatarAgent',
  'AvatarGroup',
  'AvatarIcon',
  'AvatarImage',
  'AvatarInitials',
  'AvatarMore',
  'AvatarStatus',
  'ButtonIcon',
  'ButtonTruncatedText',
  'Calendar',
  'CardAction',
  'CardContent',
  'CardDescription',
  'CardFooter',
  'CardHeader',
  'CardMedia',
  'CardTitle',
  'ComboBox',
  'ComboBoxIcon',
  'ComboBoxPrefix',
  'FileItemDescription',
  'FileItemLoading',
  'FileItemTitle',
  'FileUploadDropzone',
  'FileUploadTrigger',
  'InlineAlertAction',
  'LinkButtonTruncatedText',
  'ListItemContent',
  'ListItemDescription',
  'ListItemLabel',
  'ListItemPrefix',
  'ListItemSuffix',
  'ModalBody',
  'ModalClose',
  'ModalDescription',
  'ModalFooter',
  'ModalHeader',
  'ModalOverlay',
  'ModalTitle',
  'MultiSelectOption',
  'MultiSelectValue',
  'NavigationBarIcon',
  'NavigationBarLabel',
  'Pagination',
  'PaginationOverflow',
  'PaginationRowsPerPage',
  'SegmentedControlIcon',
  'SelectSearch',
  'SidebarHeader',
  'SidebarSection',
  'SplitButtonIcon',
  'SplitButtonTruncatedText',
  'StatusBadgeIcon',
  'StatusModalBody',
  'StatusModalFooter',
  'StatusModalTitle',
  'SystemAlertAction',
  'Table',
  'TableBody',
  'TableCell',
  'TableFoot',
  'TableHead',
  'TableHeader',
  'TableRow',
  'TabsCount',
  'TabsIcon',
  'TextInputButton',
  'TextInputIcon',
  'TextInputIconButton',
  'TextInputPrefix',
  'TextInputSuffix',
  'Tile',
  'TimePicker',
  'ToastAction',
  'ToastDescription',
]);

const components = Object.entries(lib).filter(
  ([name, value]) =>
    /^[A-Z]/.test(name) &&
    (typeof value === 'function' ||
      (typeof value === 'object' && value !== null && '$$typeof' in value)),
);
const isPlainFunction = (value: unknown) =>
  typeof value === 'function' && !('$$typeof' in (value as object));

describe('ref forwarding', () => {
  it('finds the public components', () => {
    expect(components.length).toBeGreaterThan(200);
  });

  it.each(components.filter(([name]) => !NO_ELEMENT.has(name) && !NOT_YET_FORWARDING.has(name)))(
    '%s forwards its ref',
    (_name, value) => {
      expect(isPlainFunction(value)).toBe(false);
    },
  );

  it.each([...NOT_YET_FORWARDING])('%s is still listed as not forwarding', (name) => {
    // Fixed? Then take it off NOT_YET_FORWARDING.
    expect(isPlainFunction(lib[name as keyof typeof lib])).toBe(true);
  });
});
