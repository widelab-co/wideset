---
name: FileItem
import: import { FileItem } from '@wideset/react'
group: inputs
status: stable
parts: [FileItem, FileItemThumbnail, FileItemInfo, FileItemTitle, FileItemDescription]
related: [FileUpload, FormField]
docs: https://wideset.co/components/file-item
storybook: form-fileupload-fileitem--default
---

# FileItem

> One file as a row: what it is, how big, and whether its upload is running, done or failed.

## When to use

- Under a `FileUpload`, one row per picked file.
- A list of attached files on a record, with a remove action.

## When not to use

- Adding files → `FileUpload` (FileItem only shows them).
- A gallery of image previews with no file metadata → a plain image grid, not FileItem rows.
- A file the user downloads from a table or a message → `LinkButton` with the file name.

## Anatomy

```tsx
<FileItem
  error={error}
  message="Split the archive and try again."
  onRemove={() => remove(file.id)}
  removeLabel="Remove q3-report.pdf"
>
  <FileItem.Thumbnail name="q3-report.pdf" />
  <FileItem.Info>
    <FileItem.Title>q3-report.pdf</FileItem.Title>
    <FileItem.Description>1.2 MB</FileItem.Description>
  </FileItem.Info>
</FileItem>
```

- `FileItem.Thumbnail`: the file kind, read from `name` (or `mimeType`); `src` for a real preview.
- `FileItem.Info` groups `FileItem.Title` (the file name) and `FileItem.Description` (size and time left).
  In a description,
  several children are split by a thin divider.
- Pass supporting text through `message` to show it below the row.
- The remove button and the error icon belong to the row; set `onRemove` / `error`, don't add
  them.

## Choosing props

| Prop          | Value                 | Use for                                                           |
| ------------- | --------------------- | ----------------------------------------------------------------- |
| `variant`     | `contained` (default) | Rows standing on their own in a form or on a busy surface.        |
|               | `uncontained`         | Rows inside a card or side panel that already frames them.        |
| `isLoading`   | boolean               | Upload in flight: a spinner replaces the remove button.           |
| `error`       | ReactNode             | Failed upload: headline under the row, danger tint, warning icon. |
| `hasError`    | boolean               | Error look without a headline.                                    |
| `onRemove`    | function              | Shows the remove button (hidden while loading).                   |
| `message`     | ReactNode             | Supporting content below the row.                                 |
| `removeLabel` | string                | Accessible name of the remove button. Defaults to "Remove file".  |

## States

- Uploading (`isLoading`): spinner, no remove button.
- Done: remove button when `onRemove` is set.
- Failed (`error` or `hasError`): warning icon and tint; the remove button stays so the user can
  drop the file. Error wins over `isLoading`.

## Content

- Title is the real file name, extension included.
- Description: size first ("1.2 MB"), then time left while uploading. No progress percentage.
- Omit optional description entries at the call site. A child component that renders nothing can
  still leave a divider.
- Use `error` for a short headline ("File too large") and `message` to say how to fix it
  ("Maximum file size is 10 MB.").

## Accessibility

- Pass `removeLabel` with the file name when users need to distinguish remove buttons in a list.
- The spinner and the error icon are hidden from screen readers, and nothing is announced when a
  row changes state. Announce finished or failed uploads yourself.
- Give a `src` preview an empty `alt`; the title already names the file.

## Do / Don't

```tsx
// Do: group the title and description in Info
<FileItem isLoading>
  <FileItem.Thumbnail name="demo.mp4" />
  <FileItem.Info>
    <FileItem.Title>demo.mp4</FileItem.Title>
  </FileItem.Info>
</FileItem>
```

- Keep one `variant` per list.

## Gotchas

- `error` implies `hasError`; you don't need both.
- `onRemove` only fires; removing the row from your state is your job.

## API

Full props: `https://wideset.co/components/file-item.md` · Types:
`packages/design-system/src/components/file-upload/FileItem.types.ts`
