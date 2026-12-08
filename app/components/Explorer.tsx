'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { File } from '../types';
import { useSortedFiles } from '../hooks/useSortedFiles';
import { ViewMode, SortOption } from './explorer/types';
import { ExplorerSidebar } from './explorer/ExplorerSidebar';
import { ExplorerToolbar } from './explorer/ExplorerToolbar';
import { SelectionBar } from './explorer/SelectionBar';
import { FileItem } from './explorer/FileItem';
import { FileTable } from './explorer/FileTable';

export type { ViewMode, SortOption };

interface ExplorerProps {
  fs: File[];
  setFs: React.Dispatch<React.SetStateAction<File[]>>;
  initialPath?: string | null;
  onOpen?: (file: File) => void;
  onRename?: (id: string, newName: string) => void;
  onDelete?: (id: string) => void;
  onCopy?: (files: File[]) => void;
  onCut?: (files: File[]) => void;
  onPaste?: (targetParentId: string) => void;
  clipboardFiles?: File[];
  hasClipboard?: boolean;
}

export const Explorer = React.memo(({ 
  fs, 
  setFs, 
  initialPath, 
  onOpen, 
  onRename, 
  onDelete,
  onCopy,
  onCut,
  onPaste,
  hasClipboard = false
}: ExplorerProps) => {
  const [currentPathId, setCurrentPathId] = useState(initialPath === 'root' ? 'desktop' : (initialPath || 'desktop'));
  const [history, setHistory] = useState([initialPath === 'root' ? 'desktop' : (initialPath || 'desktop')]);
  const [selection, setSelection] = useState<Set<string>>(new Set());
  const [lastSelectedIndex, setLastSelectedIndex] = useState<number | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameName, setRenameName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortOption, setSortOption] = useState<SortOption>('name');
  const [sortAscending, setSortAscending] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  // Memoized computed values
  const sideBarItems = useMemo(() => fs.filter(f => f.parentId === 'root'), [fs]);
  const currentFolder = useMemo(() => fs.find(f => f.id === currentPathId) || { name: 'This PC' }, [fs, currentPathId]);
  
  const allFilesInFolder = useMemo(() => fs.filter(f => f.parentId === currentPathId), [fs, currentPathId]);
  
  const sortedFiles = useSortedFiles(allFilesInFolder, searchQuery, sortOption, sortAscending);

  const navigateTo = useCallback((id: string) => {
    if (id === currentPathId) return;
    setHistory(prev => [...prev, id]);
    setCurrentPathId(id);
    setSelection(new Set());
    setRenamingId(null);
    setSearchQuery('');
  }, [currentPathId]);

  const goBack = useCallback(() => {
    setHistory(prev => {
      if (prev.length > 1) {
        const newHistory = [...prev];
        newHistory.pop();
        setCurrentPathId(newHistory[newHistory.length - 1]);
        setSelection(new Set());
        return newHistory;
      }
      return prev;
    });
  }, []);

  const handleFileClick = useCallback((file: File, index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (e.ctrlKey || e.metaKey) {
      // Multi-select with Ctrl
      setSelection(prev => {
        const newSelection = new Set(prev);
        if (newSelection.has(file.id)) {
          newSelection.delete(file.id);
        } else {
          newSelection.add(file.id);
        }
        return newSelection;
      });
      setLastSelectedIndex(index);
    } else if (e.shiftKey && lastSelectedIndex !== null) {
      // Range select with Shift
      const start = Math.min(lastSelectedIndex, index);
      const end = Math.max(lastSelectedIndex, index);
      const newSelection = new Set(selection);
      for (let i = start; i <= end; i++) {
        if (sortedFiles[i]) {
          newSelection.add(sortedFiles[i].id);
        }
      }
      setSelection(newSelection);
    } else {
      // Single select
      setSelection(new Set([file.id]));
      setLastSelectedIndex(index);
    }
  }, [lastSelectedIndex, sortedFiles, selection]);

  const startRename = useCallback((file: File) => {
    setRenamingId(file.id);
    setRenameName(file.name);
  }, []);

  const handleRename = useCallback((id: string, newName: string) => {
    if (!newName.trim()) {
      setRenamingId(null);
      return;
    }
    if (onRename) {
      onRename(id, newName);
    } else {
      setFs(prev => prev.map(f => f.id === id ? { ...f, name: newName } : f));
    }
    setRenamingId(null);
  }, [onRename, setFs]);

  const handleDelete = useCallback((ids: string[]) => {
    ids.forEach(id => {
      if (onDelete) {
        onDelete(id);
      } else {
        const file = fs.find(f => f.id === id);
        if (file?.parentId === 'recycle') {
          setFs(prev => prev.filter(f => f.id !== id));
        } else {
          setFs(prev => prev.map(f => f.id === id ? { ...f, parentId: 'recycle' } : f));
        }
      }
    });
    setSelection(new Set());
  }, [fs, onDelete, setFs]);

  const handleCopy = useCallback(() => {
    if (selection.size > 0 && onCopy) {
      const selectedFiles = sortedFiles.filter(f => selection.has(f.id));
      onCopy(selectedFiles);
    }
  }, [selection, sortedFiles, onCopy]);

  const handleCut = useCallback(() => {
    if (selection.size > 0 && onCut) {
      const selectedFiles = sortedFiles.filter(f => selection.has(f.id));
      onCut(selectedFiles);
    }
  }, [selection, sortedFiles, onCut]);

  const handlePaste = useCallback(() => {
    if (hasClipboard && onPaste) {
      onPaste(currentPathId);
    }
  }, [hasClipboard, onPaste, currentPathId]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (renamingId) return;
      
      if (e.key === 'F2' && selection.size === 1) {
        const fileId = Array.from(selection)[0];
        const file = fs.find(f => f.id === fileId);
        if (file) {
          e.preventDefault();
          startRename(file);
        }
      } else if (e.key === 'Delete' && selection.size > 0) {
        e.preventDefault();
        handleDelete(Array.from(selection));
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault();
        setSelection(new Set(sortedFiles.map(f => f.id)));
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        e.preventDefault();
        handleCopy();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'x') {
        e.preventDefault();
        handleCut();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        e.preventDefault();
        handlePaste();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selection, renamingId, fs, sortedFiles, startRename, handleDelete, handleCopy, handleCut, handlePaste, hasClipboard]);

  const openFile = useCallback((file: File) => {
    if (file.type === 'folder') {
      navigateTo(file.id);
    } else if (onOpen) {
      onOpen(file);
    }
  }, [navigateTo, onOpen]);

  const cancelRename = useCallback(() => setRenamingId(null), []);

  return (
    <div className="flex h-full text-sm select-none" tabIndex={0} ref={containerRef}>
      <ExplorerSidebar items={sideBarItems} currentPathId={currentPathId} onNavigate={navigateTo} />
      <div className="flex-1 flex flex-col bg-white">
        <ExplorerToolbar
          canGoBack={history.length > 1}
          onGoBack={goBack}
          folderName={currentFolder.name}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortOption={sortOption}
          onSortOptionChange={setSortOption}
          sortAscending={sortAscending}
          onToggleSortDirection={() => setSortAscending(!sortAscending)}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {selection.size > 0 && (
          <SelectionBar
            count={selection.size}
            hasClipboard={hasClipboard}
            onCopy={onCopy ? handleCopy : undefined}
            onCut={onCut ? handleCut : undefined}
            onPaste={onPaste ? handlePaste : undefined}
          />
        )}

        {/* File list */}
        <div
          className="flex-1 overflow-auto"
          onClick={() => { setSelection(new Set()); setRenamingId(null); }}
        >
          {viewMode === 'grid' ? (
            <div className="p-4 grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 content-start">
              {sortedFiles.length === 0 && (
                <div className="col-span-full text-center text-gray-400 mt-10">
                  {searchQuery ? 'No files found' : 'Folder is empty'}
                </div>
              )}
              {sortedFiles.map((file, index) => (
                <FileItem
                  key={file.id}
                  file={file}
                  isSelected={selection.has(file.id)}
                  isRenaming={renamingId === file.id}
                  renameName={renameName}
                  onRenameNameChange={setRenameName}
                  onRename={handleRename}
                  onCancelRename={cancelRename}
                  onClick={(e) => handleFileClick(file, index, e)}
                  onDoubleClick={() => openFile(file)}
                  onStartRename={() => startRename(file)}
                />
              ))}
            </div>
          ) : (
            <FileTable
              files={sortedFiles}
              selection={selection}
              renamingId={renamingId}
              renameName={renameName}
              searchQuery={searchQuery}
              onRenameNameChange={setRenameName}
              onRename={handleRename}
              onCancelRename={cancelRename}
              onFileClick={handleFileClick}
              onFileOpen={openFile}
            />
          )}
        </div>
      </div>
    </div>
  );
});

Explorer.displayName = 'Explorer';
