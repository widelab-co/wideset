/**
 * Uploading swaps the remove button for a spinner, and the description's second item (time left)
 * follows a divider. A failed upload sets `hasError`, says what failed in `FileItem.Error` and
 * how to fix it in `FileItem.Message`; both go under the row.
 */
import { FileItem } from '@wideset/react';

const remove = () => {};

export default function FileItemStates() {
  return (
    <div className="gap-ws-5 flex w-[24rem] max-w-full flex-col">
      <FileItem isLoading>
        <FileItem.Thumbnail name="product-demo.mp4" />
        <FileItem.Info>
          <FileItem.Title>product-demo.mp4</FileItem.Title>
          <FileItem.Description>
            48 MB
            {'4 seconds left'}
          </FileItem.Description>
        </FileItem.Info>
      </FileItem>
      <FileItem onRemove={remove} removeLabel="Remove q3-report.pdf">
        <FileItem.Thumbnail name="q3-report.pdf" />
        <FileItem.Info>
          <FileItem.Title>q3-report.pdf</FileItem.Title>
          <FileItem.Description>1.2 MB</FileItem.Description>
        </FileItem.Info>
      </FileItem>
      <FileItem hasError onRemove={remove} removeLabel="Remove assets.zip">
        <FileItem.Thumbnail name="assets.zip" />
        <FileItem.Info>
          <FileItem.Title>assets.zip</FileItem.Title>
          <FileItem.Description>48 MB</FileItem.Description>
        </FileItem.Info>
        <FileItem.Error>File exceeds the 25 MB limit</FileItem.Error>
        <FileItem.Message>Split the archive or upload the files one by one.</FileItem.Message>
      </FileItem>
    </div>
  );
}
