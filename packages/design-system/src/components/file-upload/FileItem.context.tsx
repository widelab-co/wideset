import { createContext, useContext } from 'react';

type FileItemContextValue = { hasError: boolean; titleId: string };

export const FileItemContext = createContext<FileItemContextValue | null>(null);

export const useFileItemContext = () => {
  const context = useContext(FileItemContext);
  if (!context) {
    throw new Error('useFileItemContext must be used within a <FileItem>');
  }
  return context;
};
