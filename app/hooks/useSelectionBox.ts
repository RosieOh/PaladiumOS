import React, { useState, useCallback } from 'react';
import { SelectionBox } from '../types';

interface UseSelectionBoxOptions {
  onStart?: () => void;
}

export const useSelectionBox = ({ onStart }: UseSelectionBoxOptions = {}) => {
  const [selectionBox, setSelectionBox] = useState<SelectionBox | null>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setSelectionBox({ startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, visible: true });
      onStart?.();
    }
  }, [onStart]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setSelectionBox(prev => (prev?.visible ? { ...prev, x: e.clientX, y: e.clientY } : prev));
  }, []);

  const handleMouseUp = useCallback(() => {
    setSelectionBox(prev => (prev?.visible ? null : prev));
  }, []);

  return { selectionBox, handleMouseDown, handleMouseMove, handleMouseUp };
};
