# FileItem

## When to use

- Under a `FileUpload`, one row per picked file.
- A list of attached files on a record, with a remove action.

## When not to use

- Adding files → `FileUpload` (FileItem only shows them).
- A gallery of image previews with no file metadata → a plain image grid, not FileItem rows.
- A file the user downloads from a table or a message → `LinkButton` with the file name.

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

- `FileItem.Error` needs `hasError` on the row: without it the headline shows in an untinted row
  with no icon (a warning in development).
- `onRemove` only fires; removing the row from your state is your job.
