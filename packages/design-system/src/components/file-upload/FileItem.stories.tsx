import { RiMusic2Fill } from '@remixicon/react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { exampleStory } from '../../stories/example';
import StatesExample from './examples/file-item/states';
import statesSource from './examples/file-item/states?raw';
import ThumbnailsExample from './examples/file-item/thumbnails';
import thumbnailsSource from './examples/file-item/thumbnails?raw';
import VariantsExample from './examples/file-item/variants';
import variantsSource from './examples/file-item/variants?raw';
import { FileItem } from './FileItem';
import type { FileItemProps } from './FileItem.types';

const variants: NonNullable<FileItemProps['variant']>[] = ['contained', 'uncontained'];

const PHOTO =
  'https://images.unsplash.com/photo-1492633423870-43d1cd2775eb?&w=128&h=128&dpr=2&q=80';

const meta = {
  title: 'Form/FileUpload/FileItem',
  tags: ['autodocs'],
  component: FileItem,
  subcomponents: {
    'FileItem.Thumbnail': FileItem.Thumbnail,
    'FileItem.Info': FileItem.Info,
  },
  parameters: {
    docs: {
      description: {
        component: `FileItem displays a file with its thumbnail, metadata, and upload state. Group the title and description in \`FileItem.Info\` and pass supporting text below the row through \`message\`.

Pairs with \`FileUpload\` — the trigger sits above, the \`FileItem\` rows beneath.

Use a plain image when only a file preview is needed, without file metadata or actions.`,
      },
    },
  },
  argTypes: {
    defaultMotion: { table: { category: 'Behavior', type: { summary: 'boolean' } } },
    variant: {
      description: 'Figma’s `Container`: contained adds the tinted background and padding.',
      control: 'radio',
      options: variants,
      table: {
        category: 'Appearance',
        type: { summary: variants.join(' | ') },
        defaultValue: { summary: 'contained' },
      },
    },
    isLoading: {
      control: 'boolean',
      table: {
        category: 'Behavior',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    hasError: {
      control: 'boolean',
      table: {
        category: 'Behavior',
        type: { summary: 'boolean' },
        defaultValue: { summary: 'false' },
      },
    },
    error: {
      control: 'text',
      table: { category: 'Content', type: { summary: 'ReactNode' } },
    },
    message: {
      control: 'text',
      table: { category: 'Content' },
    },
    onRemove: {
      table: { category: 'Events', type: { summary: '() => void' } },
    },
    removeLabel: {
      control: 'text',
      table: { category: 'Content', type: { summary: 'string' } },
    },
    children: {
      description:
        '`FileItem.Thumbnail` and `FileItem.Info`, which groups the title and description.',
      control: false,
      table: { category: 'Content', type: { summary: 'ReactNode' } },
    },
  },
} satisfies Meta<typeof FileItem>;

export default meta;

type Story = StoryObj<typeof meta>;

const samples = [
  { name: 'report.pdf', size: '1.2 MB' },
  { name: 'budget.xlsx', size: '640 KB' },
  { name: 'brief.docx', size: '88 KB' },
  { name: 'clip.mp4', size: '48 MB' },
  { name: 'photo.jpg', size: '3.4 MB' },
  { name: 'archive.zip', size: '12 MB' },
];

export const Default: Story = {
  parameters: { docs: { description: { story: 'Minimal example with editable controls.' } } },
  args: {
    variant: 'contained',
    isLoading: false,
    hasError: false,
  },
  render: (args) => (
    <div className="w-96">
      <FileItem {...args}>
        <FileItem.Thumbnail name="report.pdf" />
        <FileItem.Info>
          <FileItem.Title>report.pdf</FileItem.Title>
          <FileItem.Description>1.2 MB</FileItem.Description>
        </FileItem.Info>
      </FileItem>
    </div>
  ),
};

export const Variants: Story = exampleStory(VariantsExample, variantsSource);

export const Thumbnails: Story = exampleStory(ThumbnailsExample, thumbnailsSource);

export const Loading: Story = {
  args: { ...Default.args },
  argTypes: { isLoading: { table: { category: 'Behavior' }, control: false } },
  render: (args) => (
    <div className="gap-ws-5 flex w-96 flex-col">
      <FileItem {...args} isLoading onRemove={() => {}}>
        <FileItem.Thumbnail name="clip.mp4" />
        <FileItem.Info>
          <FileItem.Title>clip.mp4</FileItem.Title>
          <FileItem.Description>48 MB{'4 seconds left'}</FileItem.Description>
        </FileItem.Info>
      </FileItem>

      <FileItem {...args} onRemove={() => {}} isLoading>
        <FileItem.Thumbnail name="clip.mp4" />
        <FileItem.Info>
          <FileItem.Title>clip.mp4</FileItem.Title>
          <FileItem.Description>48 MB{'Calculating…'}</FileItem.Description>
        </FileItem.Info>
      </FileItem>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Set `isLoading` while the upload is in progress. The spinner replaces the remove button.',
      },
    },
  },
};

export const Errors: Story = {
  args: { ...Default.args },
  argTypes: {
    hasError: { table: { category: 'Behavior' }, control: false },
    error: { table: { category: 'Behavior' }, control: false },
  },
  render: (args) => (
    <div className="gap-ws-5 flex w-96 flex-col">
      <FileItem {...args} hasError onRemove={() => {}}>
        <FileItem.Thumbnail name="archive.zip" />
        <FileItem.Info>
          <FileItem.Title>archive.zip</FileItem.Title>
          <FileItem.Description>1.2 GB</FileItem.Description>
        </FileItem.Info>
      </FileItem>

      <FileItem {...args} error="File too large" onRemove={() => {}}>
        <FileItem.Thumbnail name="archive.zip" />
        <FileItem.Info>
          <FileItem.Title>archive.zip</FileItem.Title>
          <FileItem.Description>1.2 GB</FileItem.Description>
        </FileItem.Info>
      </FileItem>

      <FileItem
        {...args}
        error="File too large"
        message="Maximum file size is 10 MB."
        onRemove={() => {}}
      >
        <FileItem.Thumbnail name="archive.zip" />
        <FileItem.Info>
          <FileItem.Title>archive.zip</FileItem.Title>
          <FileItem.Description>1.2 GB</FileItem.Description>
        </FileItem.Info>
      </FileItem>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`hasError` shows the error state. Use `error` for the headline and `message` for guidance below it.',
      },
    },
  },
};

export const States: Story = exampleStory(StatesExample, statesSource);

export const Composition: Story = {
  args: { ...Default.args },
  render: (args) => (
    <div className="gap-ws-5 flex w-96 flex-col">
      {samples.map((sample) => (
        <FileItem
          key={sample.name}
          {...args}
          onRemove={() => {}}
          removeLabel={`Remove ${sample.name}`}
        >
          <FileItem.Thumbnail name={sample.name} />
          <FileItem.Info>
            <FileItem.Title>{sample.name}</FileItem.Title>
            <FileItem.Description>{sample.size}</FileItem.Description>
          </FileItem.Info>
        </FileItem>
      ))}
      <FileItem {...args} onRemove={() => {}} removeLabel="Remove photo-with-preview.jpg">
        <FileItem.Thumbnail src={PHOTO} alt="" />
        <FileItem.Info>
          <FileItem.Title>photo-with-preview.jpg</FileItem.Title>
          <FileItem.Description>3.4 MB{'Preview via src'}</FileItem.Description>
        </FileItem.Info>
      </FileItem>
      <FileItem {...args} onRemove={() => {}} removeLabel="Remove track.mp3">
        <FileItem.Thumbnail icon={RiMusic2Fill} />
        <FileItem.Info>
          <FileItem.Title>track.mp3</FileItem.Title>
          <FileItem.Description>9.8 MB{'Custom Icon'}</FileItem.Description>
        </FileItem.Info>
      </FileItem>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`FileItem.Thumbnail name` reads the kind off the extension — `.zip` falls back to `document`. Any `Thumbnail` content prop pins it instead: `src` for a preview, `type` for a kind, `icon` or `text` for your own.',
      },
    },
  },
};
