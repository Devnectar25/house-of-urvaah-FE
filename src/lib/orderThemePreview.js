import { useEffect, useState } from 'react';

// DEV ONLY: colour theme preview for Order History and Order Details.
// 'current' is the approved theme (always used in production). Previews, with colours in brand-theme.css:
//   'pb' Powder Blue Theme (.hou-theme-pb), 'sl' Signature Luxe Design (.hou-theme-sl: also restyles the layout).
// Remove this file once a theme is approved.

const KEY = 'hou_dev_order_theme';
const EVENT = 'hou-order-theme-change';
const THEME_CLASSES = { pb: 'hou-theme-pb', sl: 'hou-theme-sl' };

const readTheme = () => {
  if (!import.meta.env.DEV) return 'current';
  try {
    const saved = localStorage.getItem(KEY);
    return THEME_CLASSES[saved] ? saved : 'current';
  } catch {
    return 'current';
  }
};

/** Returns [theme, setTheme, themeClass]. themeClass is '' for the current theme. */
export function useOrderThemePreview() {
  const [theme, setThemeState] = useState(readTheme);

  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    const sync = () => setThemeState(readTheme());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const setTheme = (next) => {
    if (!import.meta.env.DEV) return;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(EVENT));
  };

  return [theme, setTheme, THEME_CLASSES[theme] || ''];
}
