import React from 'react';
import { File } from '../../types';
import { FileIcon } from './FileIcon';

interface FileTableProps {
  files: File[];
  selection: Set<string>;
  renamingId: string | null;
  renameName: string;
  searchQuery: string;
  onRenameNameChange: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onCancelRename: () => void;
  onFileClick: (file: File, index: number, e: React.MouseEvent) => void;
  onFileOpen: (file: File) => void;
}

export const FileTable = ({
  files,
  selection,
  renamingId,
  renameName,
  searchQuery,
  onRenameNameChange,
  onRename,
  onCancelRename,
  onFileClick,
  onFileOpen,
}: FileTableProps) => (
  <div className="p-2">
    <table className="w-full text-xs">
      <thead className="bg-gray-50 sticky top-0">
        <tr>
          <th className="text-left p-2 font-semibold text-gray-600">Name</th>
          <th className="text-left p-2 font-semibold text-gray-600">Type</th>
          <th className="text-left p-2 font-semibold text-gray-600">Size</th>
        </tr>
      </thead>
      <tbody>
        {files.length === 0 && (
          <tr>
            <td colSpan={3} className="text-center text-gray-400 p-8">
              {searchQuery ? 'No files found' : 'Folder is empty'}
            </td>
          </tr>
        )}
        {files.map((file, index) => (
          <tr
            key={file.id}
            onClick={(e) => onFileClick(file, index, e)}
            onDoubleClick={() => onFileOpen(file)}
            className={`cursor-pointer hover:bg-gray-50 ${selection.has(file.id) ? 'bg-blue-50' : ''}`}
          >
            <td className="p-2 flex items-center gap-2">
              <FileIcon type={file.type} size={16} />
              {renamingId === file.id ? (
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
                  className="flex-1 border border-blue-400 px-1 rounded"
                />
              ) : (
                <span>{file.name}</span>
              )}
            </td>
            <td className="p-2 text-gray-600">{file.type}</td>
            <td className="p-2 text-gray-600">-</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
