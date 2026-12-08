import { useState, useCallback, useEffect } from 'react';
import { File, WindowData } from '../types';
import { INITIAL_FILES } from '../constants';
import { generateId, getLocalStorage, setLocalStorage } from '../utils';

const FILES_KEY = 'os_files_v2';

export const useFileSystem = () => {
  const [files, setFiles] = useState<File[]>(() => 
    getLocalStorage(FILES_KEY, INITIAL_FILES)
  );

  // Persist to localStorage whenever files change
  useEffect(() => {
    setLocalStorage(FILES_KEY, files);
  }, [files]);

  const createNewFile = useCallback((type: 'folder' | 'file', parentId: string) => {
    const baseName = type === 'folder' ? 'New Folder' : 'New Text Document.txt';
    const newFile: File = {
      id: generateId(),
      parentId,
      name: baseName,
      type: type === 'folder' ? 'folder' : 'file',
      content: ''
    };
    setFiles(prev => [...prev, newFile]);
    return newFile;
  }, []);

  const updateFileContent = useCallback((fileId: string, newContent: string) => {
    setFiles(prev => prev.map(f => f.id === fileId ? { ...f, content: newContent } : f));
  }, []);

  const deleteFile = useCallback((id: string) => {
    const file = files.find(f => f.id === id);
    if (file?.parentId === 'recycle') {
      setFiles(prev => prev.filter(f => f.id !== id));
    } else {
      setFiles(prev => prev.map(f => f.id === id ? { ...f, parentId: 'recycle' } : f));
    }
  }, [files]);

  const renameFile = useCallback((id: string, newName: string) => {
    if (!newName.trim()) return;
    setFiles(prev => prev.map(f => f.id === id ? { ...f, name: newName } : f));
  }, []);

  const openFile = useCallback((file: File): WindowData | null => {
    if (file.type === 'folder') {
      return { initialPath: file.id, name: file.name };
    } else if (file.type === 'image') {
      return { src: file.src, name: file.name };
    } else if (file.type === 'web') {
      return { initialUrl: file.url, name: 'Edge' };
    } else {
      return { id: file.id, content: file.content, name: file.name };
    }
  }, []);

  return {
    files,
    setFiles,
    createNewFile,
    updateFileContent,
    deleteFile,
    renameFile,
    openFile
  };
};

