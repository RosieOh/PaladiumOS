import React from 'react';
import { Monitor, FileText, ArrowLeft, Trash2 } from 'lucide-react';
import { File } from '../../types';

interface ExplorerSidebarProps {
  items: File[];
  currentPathId: string;
  onNavigate: (id: string) => void;
}

export const ExplorerSidebar = ({ items, currentPathId, onNavigate }: ExplorerSidebarProps) => (
  <div className="w-48 bg-gray-50/80 backdrop-blur-sm border-r border-gray-200 p-2 flex flex-col gap-1">
    <div className="font-semibold px-2 py-2 text-gray-500 text-[10px] uppercase tracking-wider">Quick Access</div>
    {items.map(item => (
      <button
        key={item.id}
        onClick={() => onNavigate(item.id)}
        className={`flex items-center gap-2 px-2 py-1.5 rounded text-left text-xs font-medium transition-colors ${currentPathId === item.id ? 'bg-blue-100/80 text-blue-700' : 'hover:bg-gray-200/80 text-gray-700'}`}
        aria-label={`Navigate to ${item.name}`}
      >
        {item.id === 'desktop' ? <Monitor size={15} /> :
         item.id === 'documents' ? <FileText size={15} /> :
         item.id === 'downloads' ? <ArrowLeft size={15} className="rotate-[-90deg]" /> :
         <Trash2 size={15} />}
        {item.name}
      </button>
    ))}
  </div>
);
