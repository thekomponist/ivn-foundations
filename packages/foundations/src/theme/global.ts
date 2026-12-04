// theme.global.js: boot + switch for plain HTML pages (no build, no React).
// Load it as the FIRST element of <head>, blocking: <script src=".../theme.global.js"></script>
// (no async, defer or type="module"). It restores the theme before the first frame, then wires every
// .ivn-theme-switch in the page: click/Enter/Space choose, aria-pressed stays in sync, other tabs follow.
// window.IVNTheme = { get, set, subscribe } for page scripts.

import { bootTheme } from './boot';
import { connectThemeSync, getTheme, isTheme, setTheme, subscribeTheme, syncThemeSwitches } from './index';

bootTheme();

document.addEventListener('click', (e) => {
  const target = e.target as Element | null;
  const option = target?.closest?.('.ivn-theme-switch [data-theme-value]');
  if (!option) return;
  const value = option.getAttribute('data-theme-value');
  if (isTheme(value)) setTheme(value);
});
connectThemeSync();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => syncThemeSwitches());
else syncThemeSwitches();

(window as Window & { IVNTheme?: unknown }).IVNTheme = { get: getTheme, set: setTheme, subscribe: subscribeTheme };
