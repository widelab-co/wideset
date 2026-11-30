/**
 * Selecting rows opens the bar; clearing the selection closes it. Select all lives in the table
 * header, a plain Checkbox: indeterminate while only some rows are selected, it selects the rest,
 * and once every row is selected it clears them. The bar does not repeat it. The status Select,
 * searchable, sets the status of every selected row at once and shows the status they share.
 * Clear selection returns focus to that header checkbox. The count is announced by a status
 * message outside the bar, which stays exposed while the bar is closed. Keep the bar mounted and
 * toggle `isOpen`, so it can animate out.
 */
import { RiCloseLine, RiDeleteBin6Line, RiShareForwardLine } from '@remixicon/react';
import {
  ActionBar,
  Checkbox,
  IconButton,
  Select,
  StatusBadge,
  type StatusBadgeProps,
  Table,
  Tooltip,
} from '@wideset/react';
import { useRef, useState } from 'react';

type Status = 'Lead' | 'Trial' | 'Onboarding' | 'Active' | 'At risk' | 'Paused' | 'Churned';

const STATUS_COLOR: Record<Status, NonNullable<StatusBadgeProps['color']>> = {
  Lead: 'neutral',
  Trial: 'info',
  Onboarding: 'info',
  Active: 'positive',
  'At risk': 'notice',
  Paused: 'neutral',
  Churned: 'negative',
};

const statusOptions = (Object.keys(STATUS_COLOR) as Status[]).map((status) => ({
  value: status,
  label: status,
}));

const initialClients: { id: number; name: string; country: string; status: Status }[] = [
  { id: 1, name: 'Tech Nova', country: 'Brazil', status: 'Active' },
  { id: 2, name: 'Eco Solutions', country: 'Japan', status: 'Trial' },
  { id: 3, name: 'Skyline Innovations', country: 'Nigeria', status: 'At risk' },
  { id: 4, name: 'Terra Firma', country: 'Canada', status: 'Paused' },
  { id: 5, name: 'Quantum Leap', country: 'Australia', status: 'Onboarding' },
];

export default function ActionBarSelection() {
  const headerCheckboxRef = useRef<HTMLButtonElement>(null);
  const [clients, setClients] = useState(initialClients);
  const [selected, setSelected] = useState<number[]>([1, 2, 4]);
  const toggle = (id: number) =>
    setSelected((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
  const allSelected = selected.length === clients.length;
  const selectAll = (checked: boolean | 'indeterminate') =>
    setSelected(checked === true ? clients.map((client) => client.id) : []);

  const selectedStatuses = new Set(
    clients.filter((client) => selected.includes(client.id)).map((client) => client.status),
  );
  const sharedStatus = selectedStatuses.size === 1 ? [...selectedStatuses][0] : '';
  const setStatus = (status: string) =>
    setClients((rows) =>
      rows.map((client) =>
        selected.includes(client.id) ? { ...client, status: status as Status } : client,
      ),
    );

  const clearSelection = () => {
    setSelected([]);
    headerCheckboxRef.current?.focus();
  };

  const count = `${selected.length} ${selected.length === 1 ? 'row' : 'rows'} selected`;

  return (
    <div className="relative h-[23rem] w-[38rem] max-w-full [transform:translateZ(0)]">
      <Table selectionMode="multiple">
        <Table.Head>
          <Table.Row>
            <Table.Header className="w-[3rem]">
              <Checkbox
                ref={headerCheckboxRef}
                checked={allSelected || (selected.length > 0 ? 'indeterminate' : false)}
                onCheckedChange={selectAll}
                aria-label="Select all clients"
              />
            </Table.Header>
            <Table.Header>Client</Table.Header>
            <Table.Header>Country</Table.Header>
            <Table.Header>Status</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {clients.map((client) => (
            <Table.Row key={client.id} selected={selected.includes(client.id)}>
              <Table.Cell>
                <Checkbox
                  checked={selected.includes(client.id)}
                  onCheckedChange={() => toggle(client.id)}
                  aria-label={`Select ${client.name}`}
                />
              </Table.Cell>
              <Table.Cell>{client.name}</Table.Cell>
              <Table.Cell>{client.country}</Table.Cell>
              <Table.Cell>
                <StatusBadge color={STATUS_COLOR[client.status]}>{client.status}</StatusBadge>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <p role="status" className="sr-only">
        {selected.length > 0 ? count : 'Selection cleared'}
      </p>
      <ActionBar isOpen={selected.length > 0}>
        <ActionBar.Label>{count}</ActionBar.Label>
        <ActionBar.Actions aria-label="Actions for the selected clients">
          <Tooltip size="sm" arrow={false}>
            <Tooltip.Trigger asChild>
              <ActionBar.Item asChild>
                <IconButton
                  variant="secondary"
                  preset="ghost"
                  size="sm"
                  icon={RiCloseLine}
                  aria-label="Clear selection"
                  onClick={clearSelection}
                />
              </ActionBar.Item>
            </Tooltip.Trigger>
            <Tooltip.Content>
              <Tooltip.Label>Clear selection</Tooltip.Label>
            </Tooltip.Content>
          </Tooltip>
          <ActionBar.Item asChild>
            <Select
              options={statusOptions}
              value={sharedStatus}
              onValueChange={setStatus}
              hasSearch
              placeholder="Set status"
              aria-label="Status of the selected clients"
              size="sm"
              className="w-[9rem]"
            />
          </ActionBar.Item>
          <Tooltip size="sm" arrow={false}>
            <Tooltip.Trigger asChild>
              <ActionBar.Item asChild>
                <IconButton
                  variant="secondary"
                  size="sm"
                  icon={RiShareForwardLine}
                  aria-label="Forward"
                />
              </ActionBar.Item>
            </Tooltip.Trigger>
            <Tooltip.Content>
              <Tooltip.Label>Forward</Tooltip.Label>
            </Tooltip.Content>
          </Tooltip>
          <Tooltip size="sm" arrow={false}>
            <Tooltip.Trigger asChild>
              <ActionBar.Item asChild>
                <IconButton
                  variant="danger"
                  preset="ghost"
                  size="sm"
                  icon={RiDeleteBin6Line}
                  aria-label="Delete"
                />
              </ActionBar.Item>
            </Tooltip.Trigger>
            <Tooltip.Content>
              <Tooltip.Label>Delete</Tooltip.Label>
            </Tooltip.Content>
          </Tooltip>
        </ActionBar.Actions>
      </ActionBar>
    </div>
  );
}
