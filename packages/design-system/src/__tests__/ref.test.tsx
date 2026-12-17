import { RiCheckLine } from '@remixicon/react';
import { render } from '@testing-library/react';
import { createRef, type ElementType } from 'react';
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

const NEEDS_FIXTURE = new Set([
  'AccordionContent',
  'AccordionTrigger',
  'AppShellTrigger',
  'AvatarAgent',
  'AvatarGroup',
  'AvatarIcon',
  'AvatarImage',
  'AvatarInitials',
  'AvatarMore',
  'AvatarStatus',
  'Calendar',
  'CheckboxDescription',
  'CheckboxGroup',
  'CheckboxLabel',
  'ComboBoxContent',
  'ComboBoxIcon',
  'DropdownMenuCheckboxItem',
  'DropdownMenuContent',
  'DropdownMenuItem',
  'DropdownMenuItemIndicator',
  'DropdownMenuRadioItem',
  'DropdownMenuSubContent',
  'DropdownMenuSubTrigger',
  'FileUploadDropzone',
  'FileUploadTrigger',
  'FilterButton',
  'Illustration',
  'ModalContent',
  'ModalOverlay',
  'MultiSelect',
  'MultiSelectContent',
  'MultiSelectGroup',
  'MultiSelectLabel',
  'MultiSelectOption',
  'MultiSelectSeparator',
  'MultiSelectTrigger',
  'MultiSelectValue',
  'NavigationBarIcon',
  'PaginationRowsPerPage',
  'PopupContainer',
  'RadioButton',
  'RadioButtonDescription',
  'RadioButtonGroup',
  'RadioButtonLabel',
  'SelectContent',
  'SelectGroup',
  'SelectItemIndicator',
  'SelectItemText',
  'SelectLabel',
  'SelectOption',
  'SelectSearch',
  'SelectSeparator',
  'SelectValue',
  'SidebarGroupContent',
  'SidebarGroupTrigger',
  'SidepanelPanel',
  'Slider',
  'SliderLabel',
  'SplitButtonIcon',
  'SplitButtonTruncatedText',
  'StatusModalContent',
  'StatusModalOverlay',
  'SwitchDescription',
  'SwitchLabel',
  'TabsItem',
  'TextInput',
  'TextInputIcon',
  'TextInputInput',
  'TileRadio',
  'ToastDescription',
  'TooltipContent',
  'TreeViewGroup',
  'TreeViewIcon',
  'TreeViewLabel',
  'TreeViewRow',
  'TreeViewSuffix',
]);

const REF_TARGET: Record<string, string | null> = {
  AccordionIcon: null,
  CardContent: null,
  ChipIcon: null,
  ComboBox: 'combo-box-trigger',
  LinkButtonTruncatedText: 'button-truncated-text',
  Search: 'text-input-input',
  Select: 'select-trigger',
  SplitButton: null,
  Textarea: null,
};

const exports = lib as unknown as Record<string, unknown>;
const components = Object.entries(exports).filter(
  ([name, value]) =>
    /^[A-Z]/.test(name) &&
    (typeof value === 'function' ||
      (typeof value === 'object' && value !== null && '$$typeof' in value)),
);

const parentOf = (name: string) =>
  components
    .filter(
      ([parent, value]) =>
        parent !== name &&
        name.startsWith(parent) &&
        (value as Record<string, unknown>)[name.slice(parent.length)] === exports[name],
    )
    .map(([parent]) => parent)
    .sort((a, b) => b.length - a.length)[0];

const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const renderWithRef = (name: string) => {
  const ref = createRef<Element>();
  const Component = exports[name] as ElementType;
  const element = (
    <Component ref={ref} icon={RiCheckLine} value="a" label="Label" aria-label="Label">
      x
    </Component>
  );
  const parent = parentOf(name);
  if (parent) {
    const Parent = exports[parent] as ElementType;
    render(
      <Parent value="a" label="Label" aria-label="Label">
        {element}
      </Parent>,
    );
  } else {
    render(element);
  }
  return ref.current;
};

describe('ref as a prop', () => {
  it('finds the public components', () => {
    expect(components.length).toBeGreaterThan(200);
  });

  it.each(components.filter(([name]) => !NO_ELEMENT.has(name) && !NEEDS_FIXTURE.has(name)))(
    '%s puts its ref on its element',
    (name) => {
      const element = renderWithRef(name);
      expect(element).toBeInstanceOf(Element);
      const target = name in REF_TARGET ? REF_TARGET[name] : kebab(name);
      expect(element?.getAttribute('data-slot') ?? null).toBe(target);
    },
  );
});
