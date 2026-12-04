// React layer of the theme. The built file (dist/client.js) starts with
// 'use client' (tsup banner), so Next.js App Router server components can render <ThemeSwitch />.
// The directive is not written here because bundlers drop module directives in the middle of a bundle.

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { defaultTheme, getTheme, setTheme, subscribeTheme, themes, type Theme } from '../theme/index';

export interface ThemeSwitchProps {
  /** `sm` (default, 40px) for a header or toolbar, `md` (48px) for a settings page or mobile menu. */
  size?: 'sm' | 'md';
  /** Accessible name of the group. Follow the page language: "Theme" (default), "Tema" in Indonesian. */
  label?: string;
  /** Extra class names for the wrapper (layout only: never colour, padding or radius). */
  className?: string;
}

const LABELS: Record<Theme, string> = { night: 'Night', marble: 'Marble' };

const serverTheme = (): Theme => defaultTheme;

/** The current theme. Re-renders on every change (switch, other tab, OS change before a choice). */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, getTheme, serverTheme);
}

/**
 * The Night/Marble switch: two toggle buttons in a group. The selected look comes from
 * `<html data-theme>` through theme.css, so it is right from the first frame, before hydration.
 */
export function ThemeSwitch({ size = 'sm', label = 'Theme', className }: ThemeSwitchProps) {
  const theme = useTheme();
  return (
    <div
      className={className ? `ivn-theme-switch ${className}` : 'ivn-theme-switch'}
      role="group"
      aria-label={label}
      data-size={size}
    >
      {themes.map((t) => (
        <button
          key={t}
          type="button"
          className="ivn-theme-switch__option ivn-focus-ripple"
          data-theme-value={t}
          aria-pressed={theme === t}
          onClick={() => setTheme(t)}
        >
          <span className="ivn-theme-switch__mark" aria-hidden="true" />
          {LABELS[t]}
        </button>
      ))}
    </div>
  );
}

/* PageFrame client parts. PageFrame itself has no client hooks; these two
   small parts are rendered by it and hydrate on their own. PageTocList is also exported from the package entry
   too; PageMenuButton and useActiveHeading are not. */

/** One table of contents entry. */
export interface TocItem {
  /** The `id` of an h2 or h3 on this page (stable, so links keep working). */
  id: string;
  label: string;
  /** 2 (default) or 3: a level 3 entry nests in the list of the level 2 entry before it. */
  level?: 2 | 3;
}

/**
 * The id of the active heading: the last one (in `ids` order) whose top is at or above the scroll padding line
 * (header + 24px, plus 1px), else the first; the last one when the page is scrolled to the bottom. Undefined
 * until mounted, so the server HTML has no marker. Recomputed on scroll (one per animation frame), resize and
 * hashchange.
 */
export function useActiveHeading(ids: readonly string[]): string | undefined {
  const key = ids.join('\n');
  const [active, setActive] = useState<string | undefined>(undefined);
  useEffect(() => {
    const list = key ? key.split('\n') : [];
    let frame = 0;
    const update = () => {
      frame = 0;
      const heads = list.map((id) => document.getElementById(id)).filter((h): h is HTMLElement => h !== null);
      const first = heads[0];
      if (!first) {
        setActive(undefined);
        return;
      }
      const root = document.documentElement;
      const line = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 1;
      let current = first;
      for (const h of heads) {
        if (h.getBoundingClientRect().top <= line) current = h;
        else break;
      }
      if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) current = heads[heads.length - 1] ?? first;
      setActive(current.id);
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('hashchange', request);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      window.removeEventListener('hashchange', request);
    };
  }, [key]);
  return active;
}

interface TocNode {
  item: TocItem;
  children: TocItem[];
}

/** Level 3 entries go into the list of the level 2 entry before them (a leading level 3 stays at the top). */
function nestToc(items: readonly TocItem[]): TocNode[] {
  const out: TocNode[] = [];
  for (const item of items) {
    const parent = out[out.length - 1];
    if (item.level === 3 && parent && parent.item.level !== 3) parent.children.push(item);
    else out.push({ item, children: [] });
  }
  return out;
}

export interface PageTocListProps {
  /** The h2 and h3 of this page, in order. */
  items: readonly TocItem[];
}

/**
 * The table of contents list (`<ul class="ivn-navlist">`) with `aria-current="true"` on the active heading (only
 * after mount, so the server HTML has no marker). Only the list: write the wrapper yourself (`nav.ivn-page-toc`
 * with a label, or `details.ivn-page-toc-inline`). Not needed with `PageFrame toc`, which renders it.
 */
export function PageTocList({ items }: PageTocListProps) {
  const active = useActiveHeading(items.map((i) => i.id));
  const link = (item: TocItem) => (
    <a
      className="ivn-navlist__link"
      href={`#${item.id}`}
      data-level={item.level === 3 ? '3' : undefined}
      aria-current={item.id === active ? 'true' : undefined}
    >
      {item.label}
    </a>
  );
  return (
    <ul className="ivn-navlist" role="list">
      {nestToc(items).map(({ item, children }) => (
        <li key={item.id}>
          {link(item)}
          {children.length ? (
            <ul className="ivn-navlist" role="list">
              {children.map((c) => (
                <li key={c.id}>{link(c)}</li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export interface PageMenuButtonProps {
  /** The id of the `popover` panel (from useId in PageFrame). */
  menuId: string;
  /** Accessible name, stays the same when open ("Menu"). */
  label: string;
  /** The two icon spans (open, close); CSS swaps them from :popover-open. */
  children: ReactNode;
}

/**
 * The phone menu button: a outline sm icon-only button with `popovertarget`, so it opens, closes and
 * returns focus without JavaScript. After mount it also: syncs `aria-expanded` from the panel's toggle event
 * (never in the server HTML), closes the panel after a link in it is clicked, when focus leaves the panel for
 * something other than the button, and when the screen widens to 960px or more.
 */
export function PageMenuButton({ menuId, label, children }: PageMenuButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState<boolean | undefined>(undefined);
  useEffect(() => {
    const button = ref.current;
    const menu = document.getElementById(menuId);
    if (!button || !menu) return;
    let open = false;
    try {
      open = menu.matches(':popover-open');
    } catch {
      open = false; // a browser without popover: the selector is unknown
    }
    setExpanded(open);
    const hide = () => {
      if (open && typeof menu.hidePopover === 'function') menu.hidePopover();
    };
    const onToggle = (e: Event) => {
      open = (e as Event & { newState?: string }).newState === 'open';
      setExpanded(open);
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target?.closest?.('a[href]')) hide();
    };
    const onFocusOut = (e: FocusEvent) => {
      const to = e.relatedTarget as Node | null;
      if (to && to !== button && !menu.contains(to)) hide();
    };
    const wide = typeof window.matchMedia === 'function' ? window.matchMedia('(min-width: 960px)') : null;
    const onWide = () => {
      if (wide?.matches) hide();
    };
    menu.addEventListener('toggle', onToggle);
    menu.addEventListener('click', onClick);
    menu.addEventListener('focusout', onFocusOut);
    wide?.addEventListener?.('change', onWide);
    return () => {
      menu.removeEventListener('toggle', onToggle);
      menu.removeEventListener('click', onClick);
      menu.removeEventListener('focusout', onFocusOut);
      wide?.removeEventListener?.('change', onWide);
    };
  }, [menuId]);
  return (
    <button
      ref={ref}
      type="button"
      className="ivn-button ivn-focus-ripple ivn-page-menu-button"
      data-size="sm"
      data-icon-only=""
      popoverTarget={menuId}
      aria-label={label}
      aria-expanded={expanded}
    >
      {children}
    </button>
  );
}

// Tabs live in this 'use client' file (state, context, keyboard): see tabs.tsx.
export { Tabs, TabList, Tab, TabPanel } from './tabs';
export type { TabsProps, TabListProps, TabProps, TabPanelProps, TabsSize } from './tabs';

// CodeBlock copy button (state, timer, Clipboard API): see code-block-copy.tsx. Rendered by CodeBlock, a server
// component; not exported from the package entry in v0.1.
export { CodeBlockCopy } from './code-block-copy';
export type { CodeBlockCopyProps, CodeBlockCopyLabels } from './code-block-copy';

// Dialog (state, context, portal, showModal effect): see dialog.tsx.
export { Dialog, DialogTrigger, DialogContent, DialogFooter, DialogClose } from './dialog';
export type {
  DialogProps,
  DialogTriggerProps,
  DialogContentProps,
  DialogFooterProps,
  DialogCloseProps,
  DialogSize,
} from './dialog';

// Toast (state, context, timers, document listeners): see toast.tsx.
export { ToastProvider, useToast } from './toast';
export type { ToastProviderProps, ToastOptions, ToastTone, ToastApi } from './toast';

// Callout (close button state, focus move): see callout.tsx.
export { Callout } from './callout';
export type { CalloutProps, CalloutTone } from './callout';
