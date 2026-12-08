import React from 'react';
import { Folder, FileText, Image as ImageIcon, Globe } from 'lucide-react';
import { File } from '../../types';

interface FileIconProps {
  type: File['type'];
  size: number;
  filledFolder?: boolean;
}

export const FileIcon = ({ type, size, filledFolder = false }: FileIconProps) => {
  switch (type) {
    case 'folder':
      return <Folder size={size} className={`text-yellow-400${filledFolder ? ' fill-yellow-400' : ''}`} />;
    case 'image':
      return <ImageIcon size={size} className="text-purple-400" />;
    case 'web':
      return <Globe size={size} className="text-blue-400" />;
    default:
      return <FileText size={size} className="text-blue-400" />;
  }
};
