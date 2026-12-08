'use client';

import React from 'react';
import { File, Settings as SettingsType, Window } from '../types';
import { Explorer } from './Explorer';
import { SettingsApp } from './SettingsApp';
import { Notepad } from './Notepad';
import { Browser } from './Browser';
import { PhotoViewer } from './PhotoViewer';
import { Calculator } from './Calculator';
import { Paint } from './Paint';
import { Terminal } from './Terminal';

interface WindowContentProps {
  win: Window;
  files: File[];
  setFiles: React.Dispatch<React.SetStateAction<File[]>>;
  settings: SettingsType;
  setSettings: React.Dispatch<React.SetStateAction<SettingsType>>;
  clipboardFiles: File[];
  hasClipboard: boolean;
  onOpenFile: (file: File) => void;
  onRename: (id: string, newName: string) => void;
  onDelete: (id: string) => void;
  onCopy: (files: File[]) => void;
  onCut: (files: File[]) => void;
  onPaste: (targetParentId: string) => void;
  onSaveFile: (fileId: string, content: string) => void;
}

/** Maps a window's appId to the app component rendered inside its frame. */
export const WindowContent = ({
  win,
  files,
  setFiles,
  settings,
  setSettings,
  clipboardFiles,
  hasClipboard,
  onOpenFile,
  onRename,
  onDelete,
  onCopy,
  onCut,
  onPaste,
  onSaveFile,
}: WindowContentProps) => {
  switch (win.appId) {
    case 'explorer':
      return (
        <Explorer
          fs={files}
          setFs={setFiles}
          initialPath={win.data?.initialPath || 'root'}
          onOpen={onOpenFile}
          onRename={onRename}
          onDelete={onDelete}
          onCopy={onCopy}
          onCut={onCut}
          onPaste={onPaste}
          clipboardFiles={clipboardFiles}
          hasClipboard={hasClipboard}
        />
      );
    case 'settings':
      return <SettingsApp settings={settings} setSettings={setSettings} />;
    case 'notepad':
      return <Notepad fileId={win.data?.id} initialContent={win.data?.content} onSave={onSaveFile} />;
    case 'photos':
      return <PhotoViewer src={win.data?.src} name={win.data?.name} />;
    case 'edge':
      return <Browser initialUrl={win.data?.initialUrl} />;
    case 'calculator':
      return <Calculator />;
    case 'paint':
      return <Paint />;
    case 'terminal':
      return <Terminal />;
    default:
      return null;
  }
};
