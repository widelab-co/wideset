/**
 * Selecting rows opens the bar; clearing the selection closes it. Select all lives in the table
 * header, a plain Checkbox: indeterminate while only some rows are selected, it selects the rest,
 * and once every row is selected it clears them. The bar does not repeat it. Clear selection
 * returns focus to that header checkbox. The count is announced by a status message outside the
 * bar, which stays exposed while the bar is closed. Keep the bar mounted and toggle `isOpen`, so
 * it can animate out.
 */
import {
  RiCloseLine,
  RiDeleteBin6Line,
  RiSendPlaneLine,
  RiShareForwardLine,
} from '@remixicon/react';
import { ActionBar, Button, Checkbox, IconButton, Table } from '@wideset/react';
import { useRef, useState } from 'react';

const clients = [
  { id: 1, name: 'Tech Nova', country: 'Brazil', employees: 58 },
  { id: 2, name: 'Eco Solutions', country: 'Japan', employees: 72 },
  { id: 3, name: 'Skyline Innovations', country: 'Nigeria', employees: 14 },
  { id: 4, name: 'Terra Firma', country: 'Canada', employees: 49 },
  { id: 5, name: 'Quantum Leap', country: 'Australia', employees: 29 },
];

export default function ActionBarSelection() {
  const headerCheckboxRef = useRef<HTMLButtonElement>(null);
  const [selected, setSelected] = useState<number[]>([1, 2, 4]);
  const toggle = (id: number) =>
    setSelected((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
  const allSelected = selected.length === clients.length;
  const selectAll = (checked: boolean | 'indeterminate') =>
    setSelected(checked === true ? clients.map((client) => client.id) : []);

  const clearSelection = () => {
    setSelected([]);
    headerCheckboxRef.current?.focus();
  };

  const count = `${selected.length} ${selected.length === 1 ? 'row' : 'rows'} selected`;

  return (
    <div className="relative h-[23rem] w-[34rem] max-w-full [transform:translateZ(0)]">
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
            <Table.Header align="right">Employees</Table.Header>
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
              <Table.Cell align="right">{client.employees}</Table.Cell>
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
          <ActionBar.Item tooltip="Clear selection" asChild>
            <IconButton
              variant="secondary"
              preset="ghost"
              size="sm"
              icon={RiCloseLine}
              aria-label="Clear selection"
              onClick={clearSelection}
            />
          </ActionBar.Item>
          <ActionBar.Item asChild>
            <Button variant="secondary" size="sm">
              <Button.Icon icon={RiSendPlaneLine} />
              Publish
            </Button>
          </ActionBar.Item>
          <ActionBar.Item tooltip="Forward" asChild>
            <IconButton
              variant="secondary"
              size="sm"
              icon={RiShareForwardLine}
              aria-label="Forward"
            />
          </ActionBar.Item>
          <ActionBar.Item tooltip="Delete" asChild>
            <IconButton
              variant="danger"
              preset="ghost"
              size="sm"
              icon={RiDeleteBin6Line}
              aria-label="Delete"
            />
          </ActionBar.Item>
        </ActionBar.Actions>
      </ActionBar>
    </div>
  );
}
