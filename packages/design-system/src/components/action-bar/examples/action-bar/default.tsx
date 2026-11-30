/**
 * The playground's stage: the bar for four selected rows, its props set from the rail. The bar
 * is fixed to the screen; the docs stage and the Storybook canvas stand in for it.
 */
import {
  RiCloseLine,
  RiDeleteBin6Line,
  RiRefreshLine,
  RiSendPlaneLine,
  RiShareForwardLine,
} from '@remixicon/react';
import { ActionBar, type ActionBarProps, Button, IconButton, Tooltip } from '@wideset/react';

export default function ActionBarDefault(props: ActionBarProps) {
  return (
    <ActionBar isOpen {...props}>
      <ActionBar.Label>4 rows selected</ActionBar.Label>
      <ActionBar.Actions>
        <Tooltip size="sm" arrow={false}>
          <Tooltip.Trigger asChild>
            <ActionBar.Item asChild>
              <IconButton
                variant="secondary"
                preset="ghost"
                size="sm"
                icon={RiCloseLine}
                aria-label="Clear selection"
              />
            </ActionBar.Item>
          </Tooltip.Trigger>
          <Tooltip.Content>
            <Tooltip.Label>Clear selection</Tooltip.Label>
          </Tooltip.Content>
        </Tooltip>
        <ActionBar.Item asChild>
          <Button variant="secondary" size="sm">
            <Button.Icon icon={RiSendPlaneLine} />
            Publish
          </Button>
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
              <IconButton variant="secondary" size="sm" icon={RiRefreshLine} aria-label="Refresh" />
            </ActionBar.Item>
          </Tooltip.Trigger>
          <Tooltip.Content>
            <Tooltip.Label>Refresh</Tooltip.Label>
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
  );
}
