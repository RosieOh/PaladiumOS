import React from 'react';
import { Copy, Scissors, ArrowRight } from 'lucide-react';

interface SelectionBarProps {
  count: number;
  hasClipboard: boolean;
  onCopy?: () => void;
  onCut?: () => void;
  onPaste?: () => void;
}

export const SelectionBar = ({ count, hasClipboard, onCopy, onCut, onPaste }: SelectionBarProps) => (
  <div className="h-8 border-b border-gray-200 bg-blue-50/50 flex items-center gap-2 px-2 text-xs">
    <span className="text-gray-700">{count} item{count > 1 ? 's' : ''} selected</span>
    <div className="flex gap-1 ml-auto">
      {onCopy && (
        <button
          onClick={onCopy}
          className="px-2 py-1 hover:bg-blue-100 rounded flex items-center gap-1"
          title="Copy (Ctrl+C)"
        >
          <Copy size={12} /> Copy
        </button>
      )}
      {onCut && (
        <button
          onClick={onCut}
          className="px-2 py-1 hover:bg-blue-100 rounded flex items-center gap-1"
          title="Cut (Ctrl+X)"
        >
          <Scissors size={12} /> Cut
        </button>
      )}
      {hasClipboard && onPaste && (
        <button
          onClick={onPaste}
          className="px-2 py-1 hover:bg-blue-100 rounded flex items-center gap-1"
          title="Paste (Ctrl+V)"
        >
          <ArrowRight size={12} /> Paste
        </button>
      )}
    </div>
  </div>
);
