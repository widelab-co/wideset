---
'@wideset/react': minor
---

FileItem uses explicit composition so its parts render in order in React Server Components.

**Breaking**: Group the title and description in `FileItem.Info`, replace `error="…"` with `hasError` and a `FileItem.Error` part, move below-row content to `FileItem.Message`, and replace `FileItem.Loading` with `isLoading`. Set `removeLabel` for a filename-specific remove button.

```tsx
<FileItem
  isLoading={uploading}
  hasError={!!error}
  onRemove={remove}
  removeLabel="Remove report.pdf"
>
  <FileItem.Thumbnail name="report.pdf" />
  <FileItem.Info>
    <FileItem.Title>report.pdf</FileItem.Title>
    <FileItem.Description>48 MB</FileItem.Description>
  </FileItem.Info>
  {error && <FileItem.Error>{error}</FileItem.Error>}
  {error && <FileItem.Message>Choose a smaller file.</FileItem.Message>}
</FileItem>
```
