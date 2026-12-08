import { useMemo } from 'react';
import { File } from '../types';
import { SortOption } from '../components/explorer/types';

/** Filters files by search query and sorts them (folders first). */
export const useSortedFiles = (
  files: File[],
  searchQuery: string,
  sortOption: SortOption,
  sortAscending: boolean
) => {
  const filteredFiles = useMemo(() => {
    if (!searchQuery.trim()) return files;
    const query = searchQuery.toLowerCase();
    return files.filter(file => file.name.toLowerCase().includes(query));
  }, [files, searchQuery]);

  return useMemo(() => {
    const sorted = [...filteredFiles].sort((a, b) => {
      let comparison = 0;

      switch (sortOption) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
        case 'date':
          // For now, use name as date proxy
          comparison = a.name.localeCompare(b.name);
          break;
        case 'size':
          // For now, use name as size proxy
          comparison = a.name.localeCompare(b.name);
          break;
      }

      return sortAscending ? comparison : -comparison;
    });

    // Folders first
    return sorted.sort((a, b) => {
      if (a.type === 'folder' && b.type !== 'folder') return -1;
      if (a.type !== 'folder' && b.type === 'folder') return 1;
      return 0;
    });
  }, [filteredFiles, sortOption, sortAscending]);
};
