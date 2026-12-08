import React from 'react';
import { File } from '../../types';
import { FileIcon } from './FileIcon';

interface FileItemProps {
  file: File;
  isSelected: boolean;
  isRenaming: boolean;
  renameName: string;
  onRenameNameChange: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onCancelRename: () => void;
  onClick: (e: React.MouseEvent) => void;
  onDoubleClick: () => void;
  onStartRename: () => void;
}

export const FileItem = React.memo(({
  file,
  isSelected,
  isRenaming,
  renameName,
  onRenameNameChange,
  onRename,
  onCancelRename,
  onClick,
  onDoubleClick,
  onStartRename,
}: FileItemProps) => {
  return (
    <div
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onContextMenu={(e) => e.preventDefault()}
      className={`flex flex-col items-center gap-1 p-2 rounded border transition-all duration-100 group cursor-default relative
        ${isSelected ? 'bg-blue-50 border-blue-200 shadow-sm' : 'border-transparent hover:bg-gray-50'}`}
      role="button"
      aria-label={`${file.type} ${file.name}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          onDoubleClick();
        } else if (e.key === 'F2') {
          e.preventDefault();
          onStartRename();
        }
      }}
    >
      <div className="w-10 h-10 flex items-center justify-center text-gray-600 relative">
        <FileIcon type={file.type} size={36} filledFolder />
      </div>

      {isRenaming ? (
        <input
          autoFocus
          value={renameName}
          onChange={e => onRenameNameChange(e.target.value)}
          onBlur={() => onRename(file.id, renameName)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              onRename(file.id, renameName);
            } else if (e.key === 'Escape') {
              onCancelRename();
            }
          }}
          onClick={e => e.stopPropagation()}
          className="text-xs text-center w-full border border-blue-400 px-1 rounded bg-white z-10 shadow-md"
          aria-label="Rename file"
        />
      ) : (
        <span className="text-xs text-center break-all line-clamp-2 px-1 w-full text-gray-700 group-hover:text-gray-900">
          {file.name}
        </span>
      )}
    </div>
  );
});

FileItem.displayName = 'FileItem';
