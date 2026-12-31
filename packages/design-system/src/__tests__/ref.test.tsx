import * as AvatarPrimitive from '@radix-ui/react-avatar';
import * as SelectPrimitive from '@radix-ui/react-select';
import { RiCheckLine } from '@remixicon/react';
import { fireEvent, render, screen } from '@testing-library/react';
import type { ElementType, ReactElement } from 'react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import * as lib from '../index';
import {
  Accordion,
  AppShell,
  Avatar,
  AvatarAgent,
  AvatarIcon,
  AvatarImage,
  AvatarInitials,
  AvatarStatus,
  Calendar,
  Checkbox,
  CheckboxGroup,
  ComboBox,
  DropdownMenu,
  FileUpload,
  FilterButton,
  Illustration,
  Modal,
  MultiSelect,
  MultiSelectValue,
  NavigationBar,
  Pagination,
  Popup,
  ProgressStepper,
  RadioButton,
  Select,
  SelectItemIndicator,
  SelectItemText,
  Sidebar,
  Sidepanel,
  Slider,
  SplitButton,
  Spreadsheet,
  StatusModal,
  Switch,
  Table,
  Tabs,
  TextInput,
  Tile,
  Toast,
  Tooltip,
  TreeView,
} from '../index';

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

type CallbackRef = (node: Element | null) => void;

const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

const FIXTURES: Record<string, (ref: CallbackRef) => ReactElement> = {
  AccordionContent: (ref) => (
    <Accordion type="single" defaultValue="a">
      <Accordion.Item value="a">
        <Accordion.Trigger>Shipping</Accordion.Trigger>
        <Accordion.Content ref={ref}>Two days</Accordion.Content>
      </Accordion.Item>
    </Accordion>
  ),
  AccordionTrigger: (ref) => (
    <Accordion type="single" defaultValue="a">
      <Accordion.Item value="a">
        <Accordion.Trigger ref={ref}>Shipping</Accordion.Trigger>
      </Accordion.Item>
    </Accordion>
  ),
  AppShellTrigger: (ref) => (
    <AppShell>
      <Sidebar>
        <Sidebar.Section>Navigation</Sidebar.Section>
      </Sidebar>
      <AppShell.Main>
        <AppShell.Header>
          <AppShell.Trigger ref={ref} />
        </AppShell.Header>
      </AppShell.Main>
    </AppShell>
  ),
  AvatarAgent: (ref) => <AvatarAgent ref={ref} />,
  AvatarGroup: (ref) => (
    <Avatar.Group ref={ref}>
      <Avatar initials="AK" />
    </Avatar.Group>
  ),
  AvatarIcon: (ref) => <AvatarIcon ref={ref} />,
  AvatarImage: (ref) => (
    <AvatarPrimitive.Root>
      <AvatarImage ref={ref} src="/avatar.png" alt="Anna" />
    </AvatarPrimitive.Root>
  ),
  AvatarInitials: (ref) => (
    <AvatarPrimitive.Root>
      <AvatarInitials ref={ref} initials="AK" />
    </AvatarPrimitive.Root>
  ),
  AvatarMore: (ref) => (
    <Avatar.Group>
      <Avatar.More ref={ref}>+5</Avatar.More>
    </Avatar.Group>
  ),
  AvatarStatus: (ref) => <AvatarStatus ref={ref} status="online" />,
  Calendar: (ref) => <Calendar ref={ref} mode="single" />,
  CheckboxDescription: (ref) => (
    <Checkbox>
      <Checkbox.Label>Updates</Checkbox.Label>
      <Checkbox.Description ref={ref}>Once a month</Checkbox.Description>
    </Checkbox>
  ),
  CheckboxGroup: (ref) => (
    <CheckboxGroup ref={ref} aria-label="Channels">
      <Checkbox label="Email" />
    </CheckboxGroup>
  ),
  CheckboxLabel: (ref) => (
    <Checkbox>
      <Checkbox.Label ref={ref}>Updates</Checkbox.Label>
    </Checkbox>
  ),
  ComboBoxContent: (ref) => (
    <ComboBox options={OPTIONS}>
      <ComboBox.Trigger aria-label="City" />
      <ComboBox.Content ref={ref}>
        {(option) => <ComboBox.Item value={option.value} />}
      </ComboBox.Content>
    </ComboBox>
  ),
  ComboBoxIcon: (ref) => (
    <ComboBox options={OPTIONS} aria-label="City">
      <ComboBox.Prefix>
        <ComboBox.Icon ref={ref} icon={RiCheckLine} />
      </ComboBox.Prefix>
    </ComboBox>
  ),
  DropdownMenuCheckboxItem: (ref) => (
    <DropdownMenu defaultOpen>
      <DropdownMenu.Trigger>Open</DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.CheckboxItem ref={ref} checked>
          Show hidden
        </DropdownMenu.CheckboxItem>
      </DropdownMenu.Content>
    </DropdownMenu>
  ),
  DropdownMenuContent: (ref) => (
    <DropdownMenu defaultOpen>
      <DropdownMenu.Trigger>Open</DropdownMenu.Trigger>
      <DropdownMenu.Content ref={ref}>
        <DropdownMenu.Item>Rename</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu>
  ),
  DropdownMenuItem: (ref) => (
    <DropdownMenu defaultOpen>
      <DropdownMenu.Trigger>Open</DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.Item ref={ref}>Rename</DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu>
  ),
  DropdownMenuItemIndicator: (ref) => (
    <DropdownMenu defaultOpen>
      <DropdownMenu.Trigger>Open</DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.CheckboxItem checked>
          Show hidden
          <DropdownMenu.ItemIndicator ref={ref}>✓</DropdownMenu.ItemIndicator>
        </DropdownMenu.CheckboxItem>
      </DropdownMenu.Content>
    </DropdownMenu>
  ),
  DropdownMenuRadioItem: (ref) => (
    <DropdownMenu defaultOpen>
      <DropdownMenu.Trigger>Open</DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.RadioGroup value="name">
          <DropdownMenu.RadioItem ref={ref} value="name">
            Name
          </DropdownMenu.RadioItem>
        </DropdownMenu.RadioGroup>
      </DropdownMenu.Content>
    </DropdownMenu>
  ),
  DropdownMenuSubContent: (ref) => (
    <DropdownMenu defaultOpen>
      <DropdownMenu.Trigger>Open</DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.Sub open>
          <DropdownMenu.SubTrigger>Sort by</DropdownMenu.SubTrigger>
          <DropdownMenu.SubContent ref={ref}>
            <DropdownMenu.Item>Name</DropdownMenu.Item>
          </DropdownMenu.SubContent>
        </DropdownMenu.Sub>
      </DropdownMenu.Content>
    </DropdownMenu>
  ),
  DropdownMenuSubTrigger: (ref) => (
    <DropdownMenu defaultOpen>
      <DropdownMenu.Trigger>Open</DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.Sub>
          <DropdownMenu.SubTrigger ref={ref}>Sort by</DropdownMenu.SubTrigger>
        </DropdownMenu.Sub>
      </DropdownMenu.Content>
    </DropdownMenu>
  ),
  FileUploadDropzone: (ref) => <FileUpload.Dropzone ref={ref} browse onBrowse={() => {}} />,
  FileUploadTrigger: (ref) => <FileUpload.Trigger ref={ref} onBrowse={() => {}} label="Attach" />,
  FilterButton: (ref) => (
    <FilterButton ref={ref} label="Status" options={OPTIONS} onChange={() => {}} />
  ),
  Illustration: (ref) => <Illustration ref={ref} illustration="computer" />,
  ModalContent: (ref) => (
    <Modal open>
      <Modal.Content ref={ref}>
        <Modal.Title>Archive</Modal.Title>
      </Modal.Content>
    </Modal>
  ),
  ModalOverlay: (ref) => (
    <Modal open>
      <Modal.Overlay ref={ref} />
    </Modal>
  ),
  MultiSelect: (ref) => <MultiSelect ref={ref} options={OPTIONS} aria-label="Teams" />,
  MultiSelectContent: (ref) => (
    <MultiSelect defaultOpen>
      <MultiSelect.Trigger aria-label="Teams" />
      <MultiSelect.Content shouldUsePrimitive={false} ref={ref}>
        <MultiSelect.Option
          option={OPTIONS[0]}
          isSelected={false}
          isDisabled={false}
          onSelect={() => {}}
        />
      </MultiSelect.Content>
    </MultiSelect>
  ),
  MultiSelectGroup: (ref) => (
    <MultiSelect defaultOpen>
      <MultiSelect.Trigger aria-label="Teams" />
      <MultiSelect.Content shouldUsePrimitive={false}>
        <MultiSelect.Group ref={ref}>
          <MultiSelect.Option
            option={OPTIONS[0]}
            isSelected={false}
            isDisabled={false}
            onSelect={() => {}}
          />
        </MultiSelect.Group>
      </MultiSelect.Content>
    </MultiSelect>
  ),
  MultiSelectLabel: (ref) => (
    <MultiSelect defaultOpen>
      <MultiSelect.Trigger aria-label="Teams" />
      <MultiSelect.Content shouldUsePrimitive={false}>
        <MultiSelect.Group>
          <MultiSelect.Label ref={ref}>Teams</MultiSelect.Label>
          <MultiSelect.Option
            option={OPTIONS[0]}
            isSelected={false}
            isDisabled={false}
            onSelect={() => {}}
          />
        </MultiSelect.Group>
      </MultiSelect.Content>
    </MultiSelect>
  ),
  MultiSelectOption: (ref) => (
    <MultiSelect defaultOpen>
      <MultiSelect.Trigger aria-label="Teams" />
      <MultiSelect.Content shouldUsePrimitive={false}>
        <MultiSelect.Option
          ref={ref}
          option={OPTIONS[0]}
          isSelected={false}
          isDisabled={false}
          onSelect={() => {}}
        />
      </MultiSelect.Content>
    </MultiSelect>
  ),
  MultiSelectSeparator: (ref) => (
    <MultiSelect defaultOpen>
      <MultiSelect.Trigger aria-label="Teams" />
      <MultiSelect.Content shouldUsePrimitive={false}>
        <MultiSelect.Option
          option={OPTIONS[0]}
          isSelected={false}
          isDisabled={false}
          onSelect={() => {}}
        />
        <MultiSelect.Separator ref={ref} />
        <MultiSelect.Option
          option={OPTIONS[1]}
          isSelected={false}
          isDisabled={false}
          onSelect={() => {}}
        />
      </MultiSelect.Content>
    </MultiSelect>
  ),
  MultiSelectTrigger: (ref) => (
    <MultiSelect>
      <MultiSelect.Trigger ref={ref} aria-label="Teams" />
    </MultiSelect>
  ),
  MultiSelectValue: (ref) => (
    <MultiSelect>
      <MultiSelect.Trigger aria-label="Teams" />
      <MultiSelectValue
        ref={ref}
        hasValue={false}
        size="md"
        placeholder="Pick teams"
        areTagsVisible={false}
        selectedOptions={[]}
        onRemoveValue={() => {}}
      />
    </MultiSelect>
  ),
  NavigationBarIcon: (ref) => (
    <NavigationBar>
      <NavigationBar.Nav>
        <NavigationBar.Item href="#">
          <NavigationBar.Icon ref={ref} icon={RiCheckLine} />
          <NavigationBar.Label>Dashboard</NavigationBar.Label>
        </NavigationBar.Item>
      </NavigationBar.Nav>
    </NavigationBar>
  ),
  PaginationRowsPerPage: (ref) => (
    <Pagination pagesCount={10} activePage={5} rowsPerPageOptions={[5, 10, 20]}>
      <Pagination.RowsPerPage ref={ref} />
    </Pagination>
  ),
  PopupContainer: (ref) => (
    <Popup open>
      <Popup.Trigger>Share</Popup.Trigger>
      <Popup.Container ref={ref}>Link</Popup.Container>
    </Popup>
  ),
  ProgressStepperStep: (ref) => (
    <ProgressStepper>
      <ProgressStepper.Step ref={ref} step={0} title="Account" />
    </ProgressStepper>
  ),
  RadioButton: (ref) => (
    <RadioButton.Group defaultValue="a" aria-label="Plan">
      <RadioButton ref={ref} value="a" label="Annual" />
    </RadioButton.Group>
  ),
  RadioButtonDescription: (ref) => (
    <RadioButton.Group defaultValue="a" aria-label="Plan">
      <RadioButton value="a">
        <RadioButton.Label>Annual</RadioButton.Label>
        <RadioButton.Description ref={ref}>Two months free</RadioButton.Description>
      </RadioButton>
    </RadioButton.Group>
  ),
  RadioButtonGroup: (ref) => (
    <RadioButton.Group ref={ref} defaultValue="a" aria-label="Plan">
      <RadioButton value="a" label="Annual" />
    </RadioButton.Group>
  ),
  RadioButtonLabel: (ref) => (
    <RadioButton.Group defaultValue="a" aria-label="Plan">
      <RadioButton value="a">
        <RadioButton.Label ref={ref}>Annual</RadioButton.Label>
      </RadioButton>
    </RadioButton.Group>
  ),
  SelectContent: (ref) => (
    <Select defaultOpen defaultValue="a">
      <Select.Trigger aria-label="Country" />
      <Select.Content ref={ref}>
        <Select.Option value="a">Alpha</Select.Option>
      </Select.Content>
    </Select>
  ),
  SelectGroup: (ref) => (
    <Select defaultOpen defaultValue="a">
      <Select.Trigger aria-label="Country" />
      <Select.Content>
        <Select.Group ref={ref}>
          <Select.Option value="a">Alpha</Select.Option>
        </Select.Group>
      </Select.Content>
    </Select>
  ),
  SelectItemIndicator: (ref) => (
    <Select defaultOpen defaultValue="a">
      <Select.Trigger aria-label="Country" />
      <Select.Content>
        <SelectPrimitive.Item value="a">
          <SelectItemText>Alpha</SelectItemText>
          <SelectItemIndicator ref={ref}>✓</SelectItemIndicator>
        </SelectPrimitive.Item>
      </Select.Content>
    </Select>
  ),
  SelectItemText: (ref) => (
    <Select defaultOpen defaultValue="a">
      <Select.Trigger aria-label="Country" />
      <Select.Content>
        <SelectPrimitive.Item value="a">
          <SelectItemText ref={ref}>Alpha</SelectItemText>
        </SelectPrimitive.Item>
      </Select.Content>
    </Select>
  ),
  SelectLabel: (ref) => (
    <Select defaultOpen defaultValue="a">
      <Select.Trigger aria-label="Country" />
      <Select.Content>
        <Select.Group>
          <Select.Label ref={ref}>Europe</Select.Label>
          <Select.Option value="a">Alpha</Select.Option>
        </Select.Group>
      </Select.Content>
    </Select>
  ),
  SelectOption: (ref) => (
    <Select defaultOpen defaultValue="a">
      <Select.Trigger aria-label="Country" />
      <Select.Content>
        <Select.Option ref={ref} value="a">
          Alpha
        </Select.Option>
      </Select.Content>
    </Select>
  ),
  SelectSearch: (ref) => (
    <Select defaultOpen defaultValue="a">
      <Select.Trigger aria-label="Country" />
      <Select.Content>
        <Select.Search ref={ref} value="" onChange={() => {}} />
        <Select.Option value="a">Alpha</Select.Option>
      </Select.Content>
    </Select>
  ),
  SelectSeparator: (ref) => (
    <Select defaultOpen defaultValue="a">
      <Select.Trigger aria-label="Country" />
      <Select.Content>
        <Select.Option value="a">Alpha</Select.Option>
        <Select.Separator ref={ref} />
        <Select.Option value="b">Beta</Select.Option>
      </Select.Content>
    </Select>
  ),
  SelectValue: (ref) => (
    <Select defaultValue="a">
      <Select.Trigger aria-label="Country">
        <Select.Value ref={ref} placeholder="Country" />
      </Select.Trigger>
      <Select.Content>
        <Select.Option value="a">Alpha</Select.Option>
      </Select.Content>
    </Select>
  ),
  SidebarGroupContent: (ref) => (
    <Sidebar>
      <Sidebar.Group defaultOpen>
        <Sidebar.GroupContent ref={ref}>
          <Sidebar.Item href="#" icon={RiCheckLine} label="Reports" />
        </Sidebar.GroupContent>
      </Sidebar.Group>
    </Sidebar>
  ),
  SidebarGroupTrigger: (ref) => (
    <Sidebar>
      <Sidebar.Group>
        <Sidebar.Item href="#" icon={RiCheckLine} label="Reports" />
        <Sidebar.GroupTrigger ref={ref} expandLabel="Show reports" collapseLabel="Hide reports" />
        <Sidebar.GroupContent>
          <Sidebar.Item href="#" icon={RiCheckLine} label="Weekly" />
        </Sidebar.GroupContent>
      </Sidebar.Group>
    </Sidebar>
  ),
  SidepanelPanel: (ref) => (
    <Sidepanel open>
      <Sidepanel.Panel ref={ref}>
        <Sidepanel.Title>Order</Sidepanel.Title>
      </Sidepanel.Panel>
    </Sidepanel>
  ),
  Slider: (ref) => <Slider ref={ref} aria-label="Volume" defaultValue={[40]} />,
  SliderLabel: (ref) => <Slider.Label ref={ref}>0</Slider.Label>,
  SplitButtonIcon: (ref) => (
    <SplitButton icon={RiCheckLine}>
      <SplitButton.Icon ref={ref} icon={RiCheckLine} />
      Save
    </SplitButton>
  ),
  SplitButtonTruncatedText: (ref) => (
    <SplitButton icon={RiCheckLine}>
      <SplitButton.TruncatedText ref={ref}>Save</SplitButton.TruncatedText>
    </SplitButton>
  ),
  Spreadsheet: (ref) => (
    <Spreadsheet ref={ref} aria-label="Clients">
      <Spreadsheet.Body>
        <Spreadsheet.Row>
          <Spreadsheet.Cell>Acme</Spreadsheet.Cell>
        </Spreadsheet.Row>
      </Spreadsheet.Body>
    </Spreadsheet>
  ),
  SpreadsheetBody: (ref) => (
    <Spreadsheet aria-label="Clients">
      <Spreadsheet.Body ref={ref}>
        <Spreadsheet.Row>
          <Spreadsheet.Cell>Acme</Spreadsheet.Cell>
        </Spreadsheet.Row>
      </Spreadsheet.Body>
    </Spreadsheet>
  ),
  SpreadsheetCell: (ref) => (
    <Spreadsheet aria-label="Clients">
      <Spreadsheet.Body>
        <Spreadsheet.Row>
          <Spreadsheet.Cell ref={ref}>Acme</Spreadsheet.Cell>
        </Spreadsheet.Row>
      </Spreadsheet.Body>
    </Spreadsheet>
  ),
  SpreadsheetColumnHeader: (ref) => (
    <Spreadsheet aria-label="Clients">
      <Spreadsheet.Head>
        <Spreadsheet.Row>
          <Spreadsheet.ColumnHeader ref={ref}>Client</Spreadsheet.ColumnHeader>
        </Spreadsheet.Row>
      </Spreadsheet.Head>
    </Spreadsheet>
  ),
  SpreadsheetColumnHeaderIcon: (ref) => (
    <Spreadsheet aria-label="Clients">
      <Spreadsheet.Head>
        <Spreadsheet.Row>
          <Spreadsheet.ColumnHeader>
            <Spreadsheet.ColumnHeaderIcon ref={ref} icon={RiCheckLine} />
            Client
          </Spreadsheet.ColumnHeader>
        </Spreadsheet.Row>
      </Spreadsheet.Head>
    </Spreadsheet>
  ),
  SpreadsheetColumnHeaderTrigger: (ref) => (
    <Spreadsheet aria-label="Clients">
      <Spreadsheet.Head>
        <Spreadsheet.Row>
          <Spreadsheet.ColumnHeader>
            Client
            <Spreadsheet.ColumnHeaderTrigger ref={ref} aria-label="Client options" />
          </Spreadsheet.ColumnHeader>
        </Spreadsheet.Row>
      </Spreadsheet.Head>
    </Spreadsheet>
  ),
  SpreadsheetHead: (ref) => (
    <Spreadsheet aria-label="Clients">
      <Spreadsheet.Head ref={ref}>
        <Spreadsheet.Row>
          <Spreadsheet.ColumnHeader>Client</Spreadsheet.ColumnHeader>
        </Spreadsheet.Row>
      </Spreadsheet.Head>
    </Spreadsheet>
  ),
  SpreadsheetRow: (ref) => (
    <Spreadsheet aria-label="Clients">
      <Spreadsheet.Body>
        <Spreadsheet.Row ref={ref}>
          <Spreadsheet.Cell>Acme</Spreadsheet.Cell>
        </Spreadsheet.Row>
      </Spreadsheet.Body>
    </Spreadsheet>
  ),
  SpreadsheetRowHeader: (ref) => (
    <Spreadsheet aria-label="Clients">
      <Spreadsheet.Body>
        <Spreadsheet.Row>
          <Spreadsheet.RowHeader ref={ref}>1</Spreadsheet.RowHeader>
        </Spreadsheet.Row>
      </Spreadsheet.Body>
    </Spreadsheet>
  ),
  StatusModalContent: (ref) => (
    <StatusModal open>
      <StatusModal.Content ref={ref}>
        <StatusModal.Title>Delete workspace</StatusModal.Title>
      </StatusModal.Content>
    </StatusModal>
  ),
  StatusModalOverlay: (ref) => (
    <StatusModal open>
      <StatusModal.Overlay ref={ref} />
    </StatusModal>
  ),
  SwitchDescription: (ref) => (
    <Switch>
      <Switch.Label>Email</Switch.Label>
      <Switch.Description ref={ref}>Once a day</Switch.Description>
    </Switch>
  ),
  SwitchLabel: (ref) => (
    <Switch>
      <Switch.Label ref={ref}>Email</Switch.Label>
    </Switch>
  ),
  Table: (ref) => (
    <Table ref={ref}>
      <Table.Body>
        <Table.Row>
          <Table.Cell>Acme</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
  TableBody: (ref) => (
    <Table>
      <Table.Body ref={ref}>
        <Table.Row>
          <Table.Cell>Acme</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
  TableCell: (ref) => (
    <Table>
      <Table.Body>
        <Table.Row>
          <Table.Cell ref={ref}>Acme</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
  TableCellDescription: (ref) => (
    <Table>
      <Table.Body>
        <Table.Row>
          <Table.Cell>
            Acme<Table.CellDescription ref={ref}>Client</Table.CellDescription>
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
  TableFoot: (ref) => (
    <Table>
      <Table.Foot ref={ref}>
        <Table.Row>
          <Table.Cell>Total</Table.Cell>
        </Table.Row>
      </Table.Foot>
    </Table>
  ),
  TableHead: (ref) => (
    <Table>
      <Table.Head ref={ref}>
        <Table.Row>
          <Table.Header>Client</Table.Header>
        </Table.Row>
      </Table.Head>
    </Table>
  ),
  TableHeader: (ref) => (
    <Table>
      <Table.Head>
        <Table.Row>
          <Table.Header ref={ref}>Client</Table.Header>
        </Table.Row>
      </Table.Head>
    </Table>
  ),
  TableRow: (ref) => (
    <Table>
      <Table.Body>
        <Table.Row ref={ref}>
          <Table.Cell>Acme</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
  TabsItem: (ref) => (
    <Tabs defaultValue="a">
      <Tabs.List>
        <Tabs.Item ref={ref} value="a">
          Overview
        </Tabs.Item>
      </Tabs.List>
    </Tabs>
  ),
  TextInput: (ref) => <TextInput ref={ref} aria-label="Name" />,
  TextInputIcon: (ref) => (
    <TextInput>
      <TextInput.Prefix inner>
        <TextInput.Icon ref={ref} icon={RiCheckLine} />
      </TextInput.Prefix>
      <TextInput.Input aria-label="Search" />
    </TextInput>
  ),
  TextInputInput: (ref) => (
    <TextInput>
      <TextInput.Input ref={ref} aria-label="Search" />
    </TextInput>
  ),
  TileRadio: (ref) => (
    <Tile.RadioGroup aria-label="Plan" defaultValue="a">
      <Tile.Radio ref={ref} value="a" icon={RiCheckLine} title="Starter" />
    </Tile.RadioGroup>
  ),
  ToastDescription: (ref) => (
    <Toast variant="expanded" status="info">
      <Toast.Message>Import is running</Toast.Message>
      <Toast.Description ref={ref}>Keep working meanwhile.</Toast.Description>
    </Toast>
  ),
  TooltipContent: (ref) => (
    <Tooltip open>
      <Tooltip.Trigger>Search</Tooltip.Trigger>
      <Tooltip.Content ref={ref}>Search</Tooltip.Content>
    </Tooltip>
  ),
  TreeViewGroup: (ref) => (
    <TreeView aria-label="Files" defaultExpanded={['src']}>
      <TreeView.Branch value="src">
        <TreeView.Row>
          <TreeView.Label>src</TreeView.Label>
        </TreeView.Row>
        <TreeView.Group ref={ref}>
          <TreeView.Item value="src/index.ts">
            <TreeView.Row>
              <TreeView.Label>index.ts</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
        </TreeView.Group>
      </TreeView.Branch>
    </TreeView>
  ),
  TreeViewIcon: (ref) => (
    <TreeView aria-label="Files">
      <TreeView.Item value="a">
        <TreeView.Row>
          <TreeView.Icon ref={ref} icon={RiCheckLine} />
          <TreeView.Label>a.ts</TreeView.Label>
        </TreeView.Row>
      </TreeView.Item>
    </TreeView>
  ),
  TreeViewLabel: (ref) => (
    <TreeView aria-label="Files">
      <TreeView.Item value="a">
        <TreeView.Row>
          <TreeView.Label ref={ref}>a.ts</TreeView.Label>
        </TreeView.Row>
      </TreeView.Item>
    </TreeView>
  ),
  TreeViewRow: (ref) => (
    <TreeView aria-label="Files">
      <TreeView.Item value="a">
        <TreeView.Row ref={ref}>
          <TreeView.Label>a.ts</TreeView.Label>
        </TreeView.Row>
      </TreeView.Item>
    </TreeView>
  ),
  TreeViewSuffix: (ref) => (
    <TreeView aria-label="Files">
      <TreeView.Item value="a">
        <TreeView.Row>
          <TreeView.Label>a.ts</TreeView.Label>
          <TreeView.Suffix ref={ref}>3</TreeView.Suffix>
        </TreeView.Row>
      </TreeView.Item>
    </TreeView>
  ),
};

const AFTER_RENDER: Record<string, () => void> = {
  ComboBoxContent: () => fireEvent.click(screen.getByRole('combobox')),
};

const INSIDE_OWN_SLOT: Record<string, string> = {
  AccordionIcon: 'svg',
  CardContent: 'div',
  ChipIcon: 'svg',
  SplitButton: 'button',
  Textarea: 'textarea',
};

const REF_TARGET: Record<string, string> = {
  ComboBox: 'combo-box-trigger',
  LinkButtonTruncatedText: 'button-truncated-text',
  MultiSelect: 'multi-select-trigger',
  Search: 'text-input-input',
  Select: 'select-trigger',
  SelectSearch: 'text-input-input',
  SplitButtonIcon: 'button-icon',
  SplitButtonTruncatedText: 'button-truncated-text',
  TextInput: 'text-input-input',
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

const genericElement = (name: string, ref: CallbackRef) => {
  const Component = exports[name] as ElementType;
  const element = (
    <Component ref={ref} icon={RiCheckLine} value="a" label="Label" aria-label="Label">
      x
    </Component>
  );
  const parent = parentOf(name);
  if (!parent) return element;
  const Parent = exports[parent] as ElementType;
  return (
    <Parent value="a" label="Label" aria-label="Label">
      {element}
    </Parent>
  );
};

const renderWithRef = (name: string) => {
  let current: Element | null = null;
  const ref: CallbackRef = (node) => {
    current = node;
  };
  render(FIXTURES[name]?.(ref) ?? genericElement(name, ref));
  AFTER_RENDER[name]?.();
  return current;
};

class LoadedImage {
  complete = true;
  naturalWidth = 1;
  src = '';
  addEventListener() {}
  removeEventListener() {}
}

describe('ref as a prop', () => {
  const consoleError = vi.spyOn(console, 'error');

  beforeAll(() => {
    vi.stubGlobal('Image', LoadedImage);
  });

  afterAll(() => {
    vi.unstubAllGlobals();
    consoleError.mockRestore();
  });

  it('finds the public components', () => {
    expect(components.length).toBeGreaterThan(200);
  });

  it('has a fixture only for public components', () => {
    expect(Object.keys(FIXTURES).filter((name) => !(name in exports))).toEqual([]);
  });

  it.each(components.filter(([name]) => !NO_ELEMENT.has(name)))(
    '%s puts its ref on its element',
    (name) => {
      const element = renderWithRef(name) as Element | null;
      expect(element).toBeInstanceOf(Element);
      if (name in INSIDE_OWN_SLOT) {
        expect(element?.tagName.toLowerCase()).toBe(INSIDE_OWN_SLOT[name]);
        expect(element?.getAttribute('data-slot')).toBeNull();
        expect(element?.parentElement?.closest(`[data-slot="${kebab(name)}"]`)).not.toBeNull();
        return;
      }
      expect(element?.getAttribute('data-slot')).toBe(REF_TARGET[name] ?? kebab(name));
    },
  );

  it('renders every component where HTML allows its element', () => {
    const misplaced = consoleError.mock.calls.filter(([message]) =>
      String(message).includes('hydration error'),
    );
    expect(misplaced).toEqual([]);
  });
});
