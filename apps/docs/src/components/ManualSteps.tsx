import { RiCodeSSlashLine, RiFolderLine, RiFolderOpenLine } from '@remixicon/react';
import { Button, Tabs, TreeView } from '@wideset/react';
import { useMemo, useState } from 'react';

import { fileTree, type Folder } from '../lib/fileTree';
import type { CodeLang } from '../lib/highlight';
import type { ManualFile, ManualFiles } from '../lib/registry';
import { trackTab } from '../lib/track';
import { CodeBlock } from './CodeBlock';
import TabRow from './TabRow';

const langOf = (path: string): CodeLang => (path.endsWith('.tsx') ? 'tsx' : 'ts');
const nameOf = (path: string) => path.split('/').pop() ?? path;
const installCommand = (packages: string[]) =>
  `npm install ${packages.map((dependency) => `"${dependency}"`).join(' ')}`;

/** A long file shows its first screen; the rest opens on request, the copy button copies all. */
const FileCode = ({ file }: { file: ManualFile }) => {
  const [open, setOpen] = useState(false);
  const long = file.content.split('\n').length > 18;
  return (
    <div>
      <p className="mb-ws-5 font-mono typography-body-sm wrap-anywhere text-ws-static-subtle">
        {file.path}
      </p>
      <div className={`relative ${long && !open ? 'max-h-[22rem] overflow-hidden' : ''}`}>
        <CodeBlock code={file.content} lang={langOf(file.path)} />
        {long && !open && (
          <div className="docs-fade absolute inset-x-0 bottom-0 flex h-ws-24 items-end justify-center pb-ws-7">
            <Button size="sm" preset="border" variant="secondary" onClick={() => setOpen(true)}>
              Show more
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

const FolderBranch = ({ folder }: { folder: Folder<ManualFile> }) => (
  <TreeView.Branch value={folder.path}>
    <TreeView.Row>
      <TreeView.Icon icon={RiFolderLine} expandedIcon={RiFolderOpenLine} />
      <TreeView.Label>{folder.name}</TreeView.Label>
      <TreeView.Suffix>{folder.count}</TreeView.Suffix>
    </TreeView.Row>
    <TreeView.Group>
      {folder.folders.map((inner) => (
        <FolderBranch key={inner.path} folder={inner} />
      ))}
      {folder.files.map((file) => (
        <TreeView.Item key={file.path} value={file.path}>
          <TreeView.Row>
            <TreeView.Icon icon={RiCodeSSlashLine} />
            <TreeView.Label>{nameOf(file.path)}</TreeView.Label>
          </TreeView.Row>
        </TreeView.Item>
      ))}
    </TreeView.Group>
  </TreeView.Branch>
);

/**
 * The shared files as folders, closed except one that holds only folders (the components); the
 * file picked in the tree shows its code below. A page can have over ninety of them.
 */
const SharedFiles = ({ files }: { files: ManualFile[] }) => {
  const [picked, setPicked] = useState('');
  const { folders } = useMemo(() => fileTree(files), [files]);
  const file = files.find(({ path }) => path === picked);
  return (
    <>
      <div className="rounded-ws-container-lg border border-ws-static-base p-ws-5">
        <TreeView
          aria-label="Shared files"
          value={picked}
          onValueChange={setPicked}
          defaultExpanded={folders
            .filter((folder) => folder.files.length === 0)
            .map((folder) => folder.path)}
        >
          {folders.map((folder) => (
            <FolderBranch key={folder.path} folder={folder} />
          ))}
        </TreeView>
      </div>
      {file && (
        <div className="mt-ws-9">
          <FileCode key={file.path} file={file} />
        </div>
      )}
    </>
  );
};

/** One step on the vertical line: a numbered dot, the title, and what to do. */
const Step = ({
  title,
  last = false,
  children,
}: {
  title: string;
  last?: boolean;
  children?: React.ReactNode;
}) => (
  <li className="relative flex gap-ws-9 [counter-increment:step]">
    {!last && (
      <span
        aria-hidden="true"
        className="absolute top-ws-14 bottom-0 left-[13px] w-px bg-ws-static-alpha-subtle"
      />
    )}
    <span
      aria-hidden="true"
      className="grid size-ws-13 shrink-0 place-items-center rounded-ws-control-full border border-ws-static-base typography-caption-strong-md text-ws-static-strong before:content-[counter(step)]"
    />
    <div className={`min-w-0 flex-1 ${last ? '' : 'pb-ws-14'}`}>
      <h3 className="pt-ws-3 typography-label-strong-sm text-ws-static-strong">{title}</h3>
      {children && <div className="mt-ws-7">{children}</div>}
    </div>
  </li>
);

/**
 * The manual way: the npm packages, the component's files, the shared helpers, the stylesheet, then
 * the import paths.
 */
export const ManualSteps = ({ files }: { files: ManualFiles }) => (
  <ol className="[counter-reset:step]">
    {files.packages.length > 0 && (
      <Step title="Install the npm packages">
        <p className="mb-ws-7 typography-body-md leading-ws-600 text-ws-static-subtle">
          The files below import these packages. Skip any your project already has.
        </p>
        <CodeBlock
          code={installCommand(files.packages)}
          lang="bash"
          prompt
          className="[&_pre]:whitespace-pre-wrap!"
        />
      </Step>
    )}
    <Step title="Copy component files">
      <Tabs
        defaultValue={files.own[0]?.path}
        onValueChange={(path) => trackTab(nameOf(path))}
        size="sm"
        divider={false}
      >
        <TabRow>
          <Tabs.List aria-label="Component files">
            {files.own.map((file) => (
              <Tabs.Item key={file.path} value={file.path}>
                <Tabs.Label>{nameOf(file.path)}</Tabs.Label>
              </Tabs.Item>
            ))}
          </Tabs.List>
        </TabRow>
        {files.own.map((file) => (
          <Tabs.Content key={file.path} value={file.path} className="pt-ws-7">
            <FileCode file={file} />
          </Tabs.Content>
        ))}
      </Tabs>
    </Step>
    {files.shared.length > 0 && (
      <Step title="Copy the shared files">
        <p className="mb-ws-7 typography-body-md leading-ws-600 text-ws-static-subtle">
          The component imports these, and other components use them too. Copy any you do not have
          yet. Pick a file to see its code.
        </p>
        <SharedFiles files={files.shared} />
      </Step>
    )}
    <Step title="Update the stylesheet">
      <p className="mb-ws-7 typography-body-md leading-ws-600 text-ws-static-subtle">
        Adds <code className="font-mono typography-body-sm">styles/wideset.css</code>, or updates an
        older copy when that is safe. Otherwise it asks first or prints the command that replaces
        it, your edits included. In a project not set up for Wideset yet, it runs{' '}
        <a
          href="/docs/installation#1-run-init"
          className="text-ws-static-strong underline underline-offset-2"
        >
          <code className="font-mono typography-body-sm">wideset init</code>
        </a>{' '}
        first, which also changes your config files and app entry.
      </p>
      <CodeBlock code="npx wideset add styles" lang="bash" prompt />
      <p className="mt-ws-7 typography-body-md leading-ws-600 text-ws-static-subtle">
        Something still looks wrong?{' '}
        <a
          href="/docs/installation#update-a-component"
          className="text-ws-static-strong underline underline-offset-2"
        >
          Update a component
        </a>
        .
      </p>
    </Step>
    <Step
      title="Make sure the import paths match your project setup, if they have been changed from default"
      last
    />
  </ol>
);
