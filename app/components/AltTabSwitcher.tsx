'use client';

import React from 'react';
import { Window } from '../types';

interface AltTabSwitcherProps {
  windows: Window[];
  onSelect: (id: string) => void;
  onClose: () => void;
}

export const AltTabSwitcher = React.memo(({ windows, onSelect, onClose }: AltTabSwitcherProps) => (
  <div
    className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[10001] flex items-center justify-center"
    onClick={onClose}
  >
    <div
      className="bg-white/90 backdrop-blur-xl rounded-lg shadow-2xl p-4 min-w-[400px] max-w-[600px]"
      onClick={e => e.stopPropagation()}
    >
      <div className="text-xs font-semibold text-gray-500 mb-3">Press Tab to switch</div>
      <div className="grid grid-cols-4 gap-3">
        {windows.map((win, index) => (
          <button
            key={win.id}
            onClick={() => onSelect(win.id)}
            className={`p-3 rounded-lg border-2 transition-all ${
              index === 0 ? 'border-blue-500 bg-blue-50' : 'border-transparent hover:border-gray-300'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <div className="text-2xl">{win.icon}</div>
              <span className="text-xs font-medium">{win.title}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  </div>
));

AltTabSwitcher.displayName = 'AltTabSwitcher';
