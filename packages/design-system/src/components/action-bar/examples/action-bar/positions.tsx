/**
 * `bottom` (the default) keeps the bar out of the way of the page title and the headers; use
 * `top` when something else already sits at the bottom of the screen, such as a cookie banner
 * or a chat button. Here the bar holds a page's unsaved changes, with Discard and Save. The bar is
 * fixed to the viewport: each box here contains it only so the example stays on the card.
 */
import { ActionBar, Button } from '@wideset/react';

export default function ActionBarPositions() {
  return (
    <div className="gap-ws-9 flex w-[30rem] max-w-full flex-col">
      {(['bottom', 'top'] as const).map((position) => (
        <div
          key={position}
          className="rounded-ws-control-lg border-ws-static-base relative h-[9rem] [transform:translateZ(0)] overflow-hidden border"
        >
          <ActionBar isOpen position={position}>
            <ActionBar.Label>Unsaved changes</ActionBar.Label>
            <ActionBar.Actions>
              <ActionBar.Item asChild>
                <Button variant="secondary" preset="ghost" size="sm">
                  Discard
                </Button>
              </ActionBar.Item>
              <ActionBar.Item asChild>
                <Button size="sm">Save</Button>
              </ActionBar.Item>
            </ActionBar.Actions>
          </ActionBar>
        </div>
      ))}
    </div>
  );
}
