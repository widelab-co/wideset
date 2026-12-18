/** The playground's stage: a repository's folders and files, its props set from the rail. */
import {
  RiBracesLine,
  RiCodeSSlashLine,
  RiFolderLine,
  RiFolderOpenLine,
  RiMarkdownLine,
} from '@remixicon/react';
import { TreeView, type TreeViewProps } from '@wideset/react';

export default function TreeViewDefault(props: Partial<TreeViewProps>) {
  return (
    <TreeView
      aria-label="Files"
      defaultExpanded={['src', 'src/features']}
      defaultValue="src/features/bookings-table.tsx"
      className="w-[18rem] max-w-full"
      {...props}
    >
      <TreeView.Branch value="src">
        <TreeView.Row>
          <TreeView.Icon icon={RiFolderLine} expandedIcon={RiFolderOpenLine} />
          <TreeView.Label>src</TreeView.Label>
          <TreeView.Suffix>3</TreeView.Suffix>
        </TreeView.Row>
        <TreeView.Group>
          <TreeView.Branch value="src/features">
            <TreeView.Row>
              <TreeView.Icon icon={RiFolderLine} expandedIcon={RiFolderOpenLine} />
              <TreeView.Label>features</TreeView.Label>
            </TreeView.Row>
            <TreeView.Group>
              <TreeView.Item value="src/features/bookings-table.tsx">
                <TreeView.Row>
                  <TreeView.Icon icon={RiCodeSSlashLine} />
                  <TreeView.Label>bookings-table.tsx</TreeView.Label>
                </TreeView.Row>
              </TreeView.Item>
              <TreeView.Item value="src/features/bookings-toolbar.tsx">
                <TreeView.Row>
                  <TreeView.Icon icon={RiCodeSSlashLine} />
                  <TreeView.Label>bookings-toolbar.tsx</TreeView.Label>
                </TreeView.Row>
              </TreeView.Item>
            </TreeView.Group>
          </TreeView.Branch>
          <TreeView.Item value="src/main.tsx">
            <TreeView.Row>
              <TreeView.Icon icon={RiCodeSSlashLine} />
              <TreeView.Label>main.tsx</TreeView.Label>
            </TreeView.Row>
          </TreeView.Item>
        </TreeView.Group>
      </TreeView.Branch>
      <TreeView.Item value="package.json">
        <TreeView.Row>
          <TreeView.Icon icon={RiBracesLine} />
          <TreeView.Label>package.json</TreeView.Label>
        </TreeView.Row>
      </TreeView.Item>
      <TreeView.Item value="README.md">
        <TreeView.Row>
          <TreeView.Icon icon={RiMarkdownLine} />
          <TreeView.Label>README.md</TreeView.Label>
        </TreeView.Row>
      </TreeView.Item>
    </TreeView>
  );
}
