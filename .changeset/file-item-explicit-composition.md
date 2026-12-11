---
'@wideset/react': minor
---

FileItem uses explicit composition so its parts render in order in React Server Components.

**Breaking**: Group the title and description in `FileItem.Info`, move below-row content to `message`, and replace `FileItem.Loading` with `isLoading`. Set `removeLabel` for a filename-specific remove button.

```tsx
<FileItem
  isLoading={uploading}
  error={error}
  message={error ? 'Choose a smaller file.' : undefined}
  onRemove={remove}
  removeLabel="Remove report.pdf"
>
  <FileItem.Thumbnail name="report.pdf" />
  <FileItem.Info>
    <FileItem.Title>report.pdf</FileItem.Title>
    <FileItem.Description>48 MB</FileItem.Description>
  </FileItem.Info>
</FileItem>
```
