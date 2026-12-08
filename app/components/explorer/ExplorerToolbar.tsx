import React from 'react';
import { Monitor, ArrowLeft, ChevronRight, Search, List, Grid } from 'lucide-react';
import { ViewMode, SortOption } from './types';

interface ExplorerToolbarProps {
  canGoBack: boolean;
  onGoBack: () => void;
  folderName: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortOption: SortOption;
  onSortOptionChange: (option: SortOption) => void;
  sortAscending: boolean;
  onToggleSortDirection: () => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export const ExplorerToolbar = ({
  canGoBack,
  onGoBack,
  folderName,
  searchQuery,
  onSearchChange,
  sortOption,
  onSortOptionChange,
  sortAscending,
  onToggleSortDirection,
  viewMode,
  onViewModeChange,
}: ExplorerToolbarProps) => (
  <div className="h-10 border-b border-gray-200 flex items-center px-2 gap-2 bg-white/50">
    <button
      onClick={onGoBack}
      disabled={!canGoBack}
      className="p-1.5 hover:bg-gray-200 rounded disabled:opacity-30 transition-colors"
      aria-label="Go back"
    >
      <ArrowLeft size={16} />
    </button>
    <div className="flex-1 border border-gray-200 bg-gray-50 rounded-md px-3 py-1 text-gray-600 flex items-center gap-2 text-xs shadow-sm">
       <Monitor size={12} />
       <ChevronRight size={12} className="text-gray-400" />
       <span>{folderName}</span>
    </div>
    <div className="flex items-center gap-1">
      <div className="relative">
        <Search className="absolute left-2 top-1.5 text-gray-400" size={14} />
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-7 pr-2 py-1 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 w-32"
          aria-label="Search files"
        />
      </div>
      <select
        value={sortOption}
        onChange={(e) => onSortOptionChange(e.target.value as SortOption)}
        className="text-xs border border-gray-200 rounded px-2 py-1 bg-white focus:outline-none"
        aria-label="Sort by"
      >
        <option value="name">Name</option>
        <option value="type">Type</option>
        <option value="date">Date</option>
        <option value="size">Size</option>
      </select>
      <button
        onClick={onToggleSortDirection}
        className="p-1 hover:bg-gray-200 rounded"
        aria-label={sortAscending ? "Sort ascending" : "Sort descending"}
      >
        {sortAscending ? '↑' : '↓'}
      </button>
      <div className="flex border border-gray-200 rounded overflow-hidden">
        <button
          onClick={() => onViewModeChange('grid')}
          className={`p-1 ${viewMode === 'grid' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
          aria-label="Grid view"
        >
          <Grid size={14} />
        </button>
        <button
          onClick={() => onViewModeChange('list')}
          className={`p-1 ${viewMode === 'list' ? 'bg-blue-100' : 'hover:bg-gray-100'}`}
          aria-label="List view"
        >
          <List size={14} />
        </button>
      </div>
    </div>
  </div>
);
