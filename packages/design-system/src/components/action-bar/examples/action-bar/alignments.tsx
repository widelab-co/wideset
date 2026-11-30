/**
 * `center` (the default) suits a full-width page or table. Align the bar `left` or `right`
 * when what it acts on lives in one column of the layout, such as a form beside a preview, so
 * the bar stays under it. The bar is fixed to the viewport: each box here contains it
 * only so the example stays on the card.
 */
import { ActionBar, Button } from '@wideset/react';

export default function ActionBarAlignments() {
  return (
    <div className="gap-ws-9 flex w-[36rem] max-w-full flex-col">
      {(['left', 'center', 'right'] as const).map((align) => (
        <div
          key={align}
          className="rounded-ws-control-lg border-ws-static-base relative h-[5.5rem] [transform:translateZ(0)] overflow-hidden border"
        >
          <ActionBar isOpen align={align}>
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
