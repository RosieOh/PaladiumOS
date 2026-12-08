'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { File } from './types';
import { APPS, WALLPAPERS } from './constants';
import { generateId } from './utils';
import { useWindowManager } from './hooks/useWindowManager';
import { useFileSystem } from './hooks/useFileSystem';
import { useClipboard } from './hooks/useClipboard';
import { useSettings } from './hooks/useSettings';
import { useClock } from './hooks/useClock';
import { useNotifications } from './hooks/useNotifications';
import { useSelectionBox } from './hooks/useSelectionBox';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts';
import { useDesktopContextMenu } from './hooks/useDesktopContextMenu';
import { LoginScreen } from './components/LoginScreen';
import { WindowFrame } from './components/WindowFrame';
import { WindowContent } from './components/WindowContent';
import { AltTabSwitcher } from './components/AltTabSwitcher';
import { DesktopIcon } from './components/DesktopIcon';
import { ContextMenu } from './components/ContextMenu';
import { StartMenu } from './components/StartMenu';
import { Taskbar } from './components/Taskbar';
import { NotificationSystem } from './components/NotificationSystem';
import { FileProperties } from './components/FileProperties';

export default function App() {
  // --- State ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [altTabOpen, setAltTabOpen] = useState(false);
  const [propertiesFile, setPropertiesFile] = useState<File | null>(null);

  // Custom Hooks
  const windowManager = useWindowManager();
  const fileSystem = useFileSystem();
  const clipboard = useClipboard();
  const { settings, setSettings } = useSettings();
  const time = useClock();
  const { notifications, showNotification, removeNotification } = useNotifications();

  // --- Core Actions ---
  const handleOpenFile = useCallback((file: File) => {
    const fileData = fileSystem.openFile(file);
    if (fileData) {
      const appId = file.type === 'folder' ? 'explorer' :
                   file.type === 'image' ? 'photos' :
                   file.type === 'web' ? 'edge' : 'notepad';
      windowManager.openApp(appId, fileData);
      setStartMenuOpen(false);
    }
  }, [fileSystem, windowManager]);

  const handleOpenApp = useCallback((appId: string) => {
    windowManager.openApp(appId);
    setStartMenuOpen(false);
  }, [windowManager]);

  // Clipboard handlers
  const handleCopy = useCallback((files: File[]) => {
    clipboard.copy(files);
    showNotification({
      title: 'Copied',
      message: `${files.length} item${files.length > 1 ? 's' : ''} copied`,
      type: 'success',
      duration: 2000
    });
  }, [clipboard, showNotification]);

  const handleCut = useCallback((files: File[]) => {
    clipboard.cut(files);
    showNotification({
      title: 'Cut',
      message: `${files.length} item${files.length > 1 ? 's' : ''} cut`,
      type: 'info',
      duration: 2000
    });
  }, [clipboard, showNotification]);

  const handlePaste = useCallback((targetParentId: string) => {
    if (clipboard.hasClipboard && clipboard.clipboard) {
      clipboard.paste(targetParentId, (files, targetId, isCut) => {
        files.forEach(file => {
          const newFile: File = {
            ...file,
            id: generateId(),
            parentId: targetId
          };
          fileSystem.setFiles(prev => [...prev, newFile]);
        });
        if (isCut) {
          files.forEach(file => {
            fileSystem.deleteFile(file.id);
          });
        }
      });
      showNotification({
        title: 'Pasted',
        message: `${clipboard.clipboard!.files.length} item${clipboard.clipboard!.files.length > 1 ? 's' : ''} pasted`,
        type: 'success',
        duration: 2000
      });
    }
  }, [clipboard, fileSystem, showNotification]);

  // --- Interaction Handlers ---
  const { contextMenu, handleContextMenu, closeContextMenu } = useDesktopContextMenu({
    files: fileSystem.files,
    hasClipboard: clipboard.hasClipboard,
    createNewFile: fileSystem.createNewFile,
    deleteFile: fileSystem.deleteFile,
    onOpenFile: handleOpenFile,
    onOpenApp: handleOpenApp,
    onCopy: handleCopy,
    onCut: handleCut,
    onPaste: handlePaste,
    onShowProperties: setPropertiesFile,
  });

  const handleSelectionStart = useCallback(() => {
    setStartMenuOpen(false);
    closeContextMenu();
  }, [closeContextMenu]);

  const { selectionBox, handleMouseDown, handleMouseMove, handleMouseUp } =
    useSelectionBox({ onStart: handleSelectionStart });

  // Global keyboard shortcuts
  const { minimizeAll, activeWindowId, closeWindow } = windowManager;
  const openAltTab = useCallback(() => setAltTabOpen(true), []);
  const closeAltTab = useCallback(() => setAltTabOpen(false), []);
  const openExplorer = useCallback(() => handleOpenApp('explorer'), [handleOpenApp]);
  const showRunNotice = useCallback(() => showNotification({
    title: 'Run',
    message: 'Run dialog (coming soon)',
    type: 'info',
    duration: 2000
  }), [showNotification]);
  const closeActiveWindow = useCallback(() => {
    if (activeWindowId) closeWindow(activeWindowId);
  }, [activeWindowId, closeWindow]);

  useGlobalShortcuts({
    onAltTabOpen: openAltTab,
    onAltTabClose: closeAltTab,
    onMinimizeAll: minimizeAll,
    onOpenExplorer: openExplorer,
    onRun: showRunNotice,
    onCloseActiveWindow: closeActiveWindow,
  });

  // Memoized values
  const desktopItems = useMemo(() =>
    fileSystem.files.filter(f => f.parentId === 'desktop'),
    [fileSystem.files]
  );

  const visibleWindows = useMemo(() =>
    windowManager.windows.filter(w => !w.isMinimized).reverse(),
    [windowManager.windows]
  );

  const wallpaperGradient = useMemo(() =>
    WALLPAPERS.find(w => w.id === settings.wallpaper)?.color || WALLPAPERS[0].color,
    [settings.wallpaper]
  );

  if (!isLoggedIn) {
    return <LoginScreen onLogin={() => setIsLoggedIn(true)} user={{ name: settings.username || 'Admin' }} />;
  }

  return (
    <div
      className={`h-screen w-screen overflow-hidden select-none font-sans bg-gradient-to-br ${wallpaperGradient} relative`}
      onContextMenu={(e) => handleContextMenu(e, null)}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {/* Selection Box Visual */}
      {selectionBox && selectionBox.visible && (
        <div
          className="absolute border border-blue-500 bg-blue-400/20 z-0 pointer-events-none"
          style={{
            left: Math.min(selectionBox.startX, selectionBox.x),
            top: Math.min(selectionBox.startY, selectionBox.y),
            width: Math.abs(selectionBox.x - selectionBox.startX),
            height: Math.abs(selectionBox.y - selectionBox.startY),
          }}
        />
      )}

      {/* Desktop Icons */}
      <div className="absolute inset-0 p-2 grid grid-flow-col grid-rows-[repeat(auto-fill,100px)] gap-2 w-fit content-start pointer-events-none z-0">
        {desktopItems.map(item => (
          <div key={item.id} className="pointer-events-auto" onContextMenu={(e) => { e.stopPropagation(); handleContextMenu(e, item.id); }}>
             <DesktopIcon item={item} onOpen={() => handleOpenFile(item)} />
          </div>
        ))}
      </div>

      {/* Windows */}
      {windowManager.windows.map(win => (
        <WindowFrame
          key={win.id}
          window={win}
          active={windowManager.activeWindowId === win.id}
          onClose={() => windowManager.closeWindow(win.id)}
          onMinimize={() => windowManager.toggleMinimize(win.id)}
          onMaximize={() => windowManager.toggleMaximize(win.id)}
          onFocus={() => windowManager.focusWindow(win.id)}
          onPositionUpdate={(x, y) => windowManager.updateWindowPosition(win.id, x, y)}
          onSizeUpdate={(w, h) => windowManager.updateWindowSize(win.id, w, h)}
        >
          <WindowContent
            win={win}
            files={fileSystem.files}
            setFiles={fileSystem.setFiles}
            settings={settings}
            setSettings={setSettings}
            clipboardFiles={clipboard.clipboard?.files || []}
            hasClipboard={clipboard.hasClipboard}
            onOpenFile={handleOpenFile}
            onRename={fileSystem.renameFile}
            onDelete={fileSystem.deleteFile}
            onCopy={handleCopy}
            onCut={handleCut}
            onPaste={handlePaste}
            onSaveFile={fileSystem.updateFileContent}
          />
        </WindowFrame>
      ))}

      {/* Alt+Tab Switcher */}
      {altTabOpen && visibleWindows.length > 0 && (
        <AltTabSwitcher
          windows={visibleWindows}
          onSelect={(id) => {
            windowManager.focusWindow(id);
            setAltTabOpen(false);
          }}
          onClose={() => setAltTabOpen(false)}
        />
      )}

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu {...contextMenu} onClose={closeContextMenu} />
      )}

      {/* Start Menu */}
      {startMenuOpen && (
        <StartMenu
          apps={APPS}
          onAppClick={handleOpenApp}
          settings={settings}
          onLogout={() => { setIsLoggedIn(false); setStartMenuOpen(false); }}
        />
      )}

      {/* Notification System */}
      <NotificationSystem
        notifications={notifications}
        onRemove={removeNotification}
      />

      {/* File Properties */}
      {propertiesFile && (
        <FileProperties
          file={propertiesFile}
          onClose={() => setPropertiesFile(null)}
        />
      )}

      {/* Taskbar */}
      <Taskbar
        startMenuOpen={startMenuOpen}
        onStartMenuToggle={() => setStartMenuOpen(!startMenuOpen)}
        apps={APPS}
        windows={windowManager.windows}
        activeWindowId={windowManager.activeWindowId}
        onAppClick={handleOpenApp}
        onWindowFocus={windowManager.focusWindow}
        onWindowMinimize={windowManager.toggleMinimize}
        time={time}
        settings={settings}
        onSettingsClick={() => handleOpenApp('settings')}
        onMinimizeAll={windowManager.minimizeAll}
      />
    </div>
  );
}
