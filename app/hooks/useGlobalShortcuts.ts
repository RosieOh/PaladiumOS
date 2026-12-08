import { useEffect } from 'react';

interface ShortcutHandlers {
  onAltTabOpen: () => void;
  onAltTabClose: () => void;
  onMinimizeAll: () => void;
  onOpenExplorer: () => void;
  onRun: () => void;
  onCloseActiveWindow: () => void;
}

export const useGlobalShortcuts = ({
  onAltTabOpen,
  onAltTabClose,
  onMinimizeAll,
  onOpenExplorer,
  onRun,
  onCloseActiveWindow,
}: ShortcutHandlers) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;

      if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        onAltTabOpen();
      }
      if (mod && e.key === 'd') {
        e.preventDefault();
        onMinimizeAll();
      }
      if (mod && e.key === 'e') {
        e.preventDefault();
        onOpenExplorer();
      }
      if (mod && e.key === 'r') {
        e.preventDefault();
        onRun();
      }
      if (e.altKey && e.key === 'F4') {
        e.preventDefault();
        onCloseActiveWindow();
      }
      if (mod && e.key === 'w') {
        e.preventDefault();
        onCloseActiveWindow();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && !e.altKey) {
        onAltTabClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onAltTabOpen, onAltTabClose, onMinimizeAll, onOpenExplorer, onRun, onCloseActiveWindow]);
};
