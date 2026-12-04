// @ivn/foundations/theme: the theme runtime without React.
// State lives on <html> as data-theme. The saved choice is localStorage["ivn-theme"].
// Safe to import on the server: nothing touches the DOM until a function is called.

import { defaultTheme, themes, type Theme } from '../themes';

export { bootTheme, themeBootScript } from './boot';
export { themes, defaultTheme };
export type { Theme };

/** localStorage key of the saved theme choice. */
export const THEME_STORAGE_KEY = 'ivn-theme';
/** Event sent on `document` after every theme change, with `detail: { theme }`. */
export const THEME_CHANGE_EVENT = 'ivn:themechange';

/** `detail` of the `ivn:themechange` event. */
export interface ThemeChangeDetail {
  theme: Theme;
}

const SWITCHING = 'data-theme-switching';
const OPTION = '.ivn-theme-switch [data-theme-value]';

type ThemeWindow = Window & { __ivnThemeChosen?: boolean };

const hasDom = () => typeof document !== 'undefined';

/** True for `'night'` and `'marble'`. */
export function isTheme(value: unknown): value is Theme {
  return value === 'night' || value === 'marble';
}

/** The saved choice, or null when there is none, it is not a theme, or storage is blocked. */
export function getStoredTheme(): Theme | null {
  try {
    const t = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(t) ? t : null;
  } catch {
    return null;
  }
}

/** The theme the operating system asks for: Marble for `prefers-color-scheme: light`, else Night. */
export function getSystemTheme(): Theme {
  try {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'marble' : 'night';
  } catch {
    return defaultTheme;
  }
}

/** The theme on `<html>` now. Night when no attribute is set, and on the server. */
export function getTheme(): Theme {
  if (!hasDom()) return defaultTheme;
  return document.documentElement.getAttribute('data-theme') === 'marble' ? 'marble' : 'night';
}

/** Sets `aria-pressed` on every theme switch option in the page to match the current theme. */
export function syncThemeSwitches(root: ParentNode = document): void {
  const t = getTheme();
  root.querySelectorAll(OPTION).forEach((b) => {
    b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-value') === t));
  });
}

let switchId = 0;

function apply(theme: Theme, save: boolean): void {
  const d = document.documentElement;
  if (theme === getTheme() && d.hasAttribute('data-theme')) {
    if (save) persist(theme);
    syncThemeSwitches();
    return;
  }
  const id = ++switchId;
  d.setAttribute(SWITCHING, '');
  d.setAttribute('data-theme', theme);
  if (save) persist(theme);
  syncThemeSwitches();
  document.dispatchEvent(new CustomEvent<ThemeChangeDetail>(THEME_CHANGE_EVENT, { detail: { theme } }));
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (id === switchId) d.removeAttribute(SWITCHING);
    }),
  );
}

function persist(theme: Theme): void {
  // A choice made in this page view stops the OS from switching the theme, even when storage is blocked.
  (window as ThemeWindow).__ivnThemeChosen = true;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage blocked: the theme still changes for this page view.
  }
}

/**
 * Chooses a theme, as a press on the switch does: changes `<html data-theme>` at once (transitions
 * frozen for two frames), saves the choice, updates every switch and sends `ivn:themechange`.
 * Choosing the current theme changes nothing on screen. Values other than a theme are ignored.
 */
export function setTheme(theme: Theme): void {
  if (!hasDom() || !isTheme(theme)) return;
  apply(theme, true);
}

let connections = 0;
function onStorage(e: StorageEvent): void {
  if (e.key !== THEME_STORAGE_KEY) return;
  if (isTheme(e.newValue)) apply(e.newValue, false);
  else if (e.newValue === null && !(window as ThemeWindow).__ivnThemeChosen) apply(getSystemTheme(), false);
}

/**
 * Follows theme choices made in other tabs (the `storage` event) without saving again.
 * Returns a function that disconnects. Calls are counted, so connect as often as you like.
 */
export function connectThemeSync(): () => void {
  if (!hasDom()) return () => {};
  if (connections++ === 0) window.addEventListener('storage', onStorage);
  let open = true;
  return () => {
    if (!open) return;
    open = false;
    if (--connections === 0) window.removeEventListener('storage', onStorage);
  };
}

/**
 * Calls `listener` after every theme change (switch, other tab, OS change before a choice).
 * Also connects the cross-tab sync while subscribed. Fits React `useSyncExternalStore`.
 */
export function subscribeTheme(listener: (theme: Theme) => void): () => void {
  if (!hasDom()) return () => {};
  const onChange = (e: Event) => listener((e as CustomEvent<ThemeChangeDetail>).detail?.theme ?? getTheme());
  document.addEventListener(THEME_CHANGE_EVENT, onChange);
  const disconnect = connectThemeSync();
  return () => {
    document.removeEventListener(THEME_CHANGE_EVENT, onChange);
    disconnect();
  };
}
