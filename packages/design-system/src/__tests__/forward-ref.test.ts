import { describe, expect, it } from 'vitest';

import * as lib from '../index';

const NO_ELEMENT = new Set([
  'DropdownMenu',
  'DropdownMenuPortal',
  'DropdownMenuSub',
  'Modal',
  'MotionProvider',
  'Popup',
  'SidebarCollapsed',
  'SidebarExpanded',
  'Sidepanel',
  'StatusModal',
  'ToastContext',
  'ToastMessage',
  'ToastProvider',
  'Tooltip',
  'TooltipPortal',
]);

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
  'FormField',
  'FormFieldAside',
  'FormFieldControl',
  'FormFieldDescription',
  'FormFieldError',
  'FormFieldLabel',
  'FormFieldLabelSuffix',
  'FormFieldTooltip',
  'LinkButtonTruncatedText',
  'ListItemContent',
  'ListItemDescription',
  'ListItemLabel',
  'ListItemPrefix',
  'ListItemSuffix',
  'ModalFooter',
  'ModalHeader',
  'ModalOverlay',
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
  'SplitButtonTruncatedText',
  'StatusBadgeIcon',
  'StatusModalBody',
  'StatusModalFooter',
  'StatusModalTitle',
  'Table',
  'TableBody',
  'TableCell',
  'TableFoot',
  'TableHead',
  'TableHeader',
  'TableRow',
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
const forwardsRef = (value: unknown): boolean => {
  if (typeof value !== 'object' || value === null) return false;
  const { $$typeof, type } = value as { $$typeof?: symbol; type?: unknown };
  if ($$typeof === Symbol.for('react.forward_ref')) return true;
  return $$typeof === Symbol.for('react.memo') && forwardsRef(type);
};

describe('ref forwarding', () => {
  it('finds the public components', () => {
    expect(components.length).toBeGreaterThan(200);
  });

  it.each(components.filter(([name]) => !NO_ELEMENT.has(name) && !NOT_YET_FORWARDING.has(name)))(
    '%s forwards its ref',
    (_name, value) => {
      expect(forwardsRef(value)).toBe(true);
    },
  );

  it.each([...NOT_YET_FORWARDING])('%s is still listed as not forwarding', (name) => {
    expect(forwardsRef(lib[name as keyof typeof lib])).toBe(false);
  });
});
