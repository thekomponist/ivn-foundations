// Theme boot.
// This function is the single source of the boot code: `themeBootScript` is its source text, and the
// plain HTML script (theme.global.js) calls it. So it must be self-contained: no imports, no outer
// names, ES5 syntax only, and the storage key, event name and attribute names written inline.
//
// What it does, before the first frame:
// 1. A valid saved choice in localStorage["ivn-theme"] wins.
// 2. Otherwise the operating system decides: prefers-color-scheme light -> Marble, anything else -> Night.
// 0. First of all it sets data-theme-js on <html>: theme.css hides .ivn-theme-switch
//    without it, so a page without JavaScript shows no dead switch. Set before storage and matchMedia,
//    so it is there even when both throw. Not a user API.
// 3. It sets data-theme on <html>. Storage errors (private mode, sandboxed iframe) are swallowed.
// 4. While there is no saved choice (and no choice made in this page view, window.__ivnThemeChosen),
//    a change of prefers-color-scheme is followed at once, with the same steps as a switch press.

/* eslint-disable no-var */
export function bootTheme(): void {
  try {
    var KEY = 'ivn-theme';
    var w = window as Window & { __ivnThemeChosen?: boolean };
    var d = document.documentElement;
    d.setAttribute('data-theme-js', '');
    var mq: MediaQueryList | null = null;
    var valid = function (t: unknown) {
      return t === 'night' || t === 'marble';
    };
    var stored = function (): string | null {
      try {
        var t = w.localStorage.getItem(KEY);
        return valid(t) ? t : null;
      } catch {
        return null;
      }
    };
    var system = function () {
      return mq && mq.matches ? 'marble' : 'night';
    };
    try {
      mq = w.matchMedia('(prefers-color-scheme: light)');
    } catch {
      mq = null;
    }
    d.setAttribute('data-theme', stored() || system());
    var follow = function () {
      if (stored() || w.__ivnThemeChosen) return;
      var t = system();
      if (t === (d.getAttribute('data-theme') === 'marble' ? 'marble' : 'night')) return;
      d.setAttribute('data-theme-switching', '');
      d.setAttribute('data-theme', t);
      var b = document.querySelectorAll('.ivn-theme-switch [data-theme-value]');
      for (var i = 0; i < b.length; i++) {
        var o = b.item(i);
        o.setAttribute('aria-pressed', String(o.getAttribute('data-theme-value') === t));
      }
      document.dispatchEvent(new CustomEvent('ivn:themechange', { detail: { theme: t } }));
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          d.removeAttribute('data-theme-switching');
        });
      });
    };
    // addEventListener on MediaQueryList: Safari 14+, Chrome 45+, Firefox 55+.
    if (mq && mq.addEventListener) mq.addEventListener('change', follow);
  } catch {
    // Never break the page.
  }
}

/**
 * The boot script as a string, for `<script dangerouslySetInnerHTML={{ __html: themeBootScript }} />`.
 * Put it first in `<head>`, before any stylesheet, without `async`, `defer` or `type="module"`.
 */
export const themeBootScript = `(${bootTheme.toString()})();`;
