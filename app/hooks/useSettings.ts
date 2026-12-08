import { useState, useEffect } from 'react';
import { Settings } from '../types';
import { getLocalStorage, setLocalStorage } from '../utils';

const SETTINGS_KEY = 'os_settings_v2';

const DEFAULT_SETTINGS: Settings = {
  wallpaper: 'nature',
  theme: 'light',
  time24h: false,
  username: 'Admin',
};

export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>(() =>
    getLocalStorage(SETTINGS_KEY, DEFAULT_SETTINGS)
  );

  useEffect(() => {
    setLocalStorage(SETTINGS_KEY, settings);
  }, [settings]);

  return { settings, setSettings };
};
