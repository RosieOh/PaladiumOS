import React, { useState, useCallback } from 'react';
import { Folder, Settings, FileText, RefreshCw, Trash2, Maximize2, Copy, Scissors } from 'lucide-react';
import { File, ContextMenuState } from '../types';

interface DesktopContextMenuDeps {
  files: File[];
  hasClipboard: boolean;
  createNewFile: (type: 'folder' | 'file', parentId: string) => void;
  deleteFile: (id: string) => void;
  onOpenFile: (file: File) => void;
  onOpenApp: (appId: string) => void;
  onCopy: (files: File[]) => void;
  onCut: (files: File[]) => void;
  onPaste: (targetParentId: string) => void;
  onShowProperties: (file: File) => void;
}

export const useDesktopContextMenu = ({
  files,
  hasClipboard,
  createNewFile,
  deleteFile,
  onOpenFile,
  onOpenApp,
  onCopy,
  onCut,
  onPaste,
  onShowProperties,
}: DesktopContextMenuDeps) => {
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);

  const closeContextMenu = useCallback(() => setContextMenu(null), []);

  const handleContextMenu = useCallback((e: React.MouseEvent, fileId: string | null = null) => {
    e.preventDefault();
    const isDesktop = !fileId;

    const options: ContextMenuState['options'] = [
      { label: 'Refresh', icon: <RefreshCw size={14}/>, action: () => window.location.reload() },
      { divider: true },
    ];

    if (isDesktop) {
      options.push(
        { label: 'New Folder', icon: <Folder size={14}/>, action: () => createNewFile('folder', 'desktop') },
        { label: 'New Text File', icon: <FileText size={14}/>, action: () => createNewFile('file', 'desktop') },
        { divider: true }
      );
      if (hasClipboard) {
        options.push(
          { label: 'Paste', icon: <Copy size={14}/>, action: () => onPaste('desktop') },
          { divider: true }
        );
      }
      options.push(
        { label: 'Personalize', icon: <Settings size={14}/>, action: () => onOpenApp('settings') }
      );
    } else {
      const file = files.find(f => f.id === fileId);
      options.push(
        { label: 'Open', icon: <Maximize2 size={14}/>, action: () => file && onOpenFile(file) },
        { label: 'Copy', icon: <Copy size={14}/>, action: () => file && onCopy([file]) },
        { label: 'Cut', icon: <Scissors size={14}/>, action: () => file && onCut([file]) }
      );
      if (hasClipboard) {
        options.push(
          { label: 'Paste', icon: <Copy size={14}/>, action: () => onPaste(file?.parentId || 'desktop') }
        );
      }
      options.push(
        { label: 'Delete', icon: <Trash2 size={14}/>, action: () => fileId && deleteFile(fileId) },
        { divider: true },
        { label: 'Properties', icon: <Settings size={14}/>, action: () => file && onShowProperties(file) }
      );
    }

    setContextMenu({ x: e.clientX, y: e.clientY, options });
  }, [files, hasClipboard, createNewFile, deleteFile, onOpenFile, onOpenApp, onCopy, onCut, onPaste, onShowProperties]);

  return { contextMenu, handleContextMenu, closeContextMenu };
};
