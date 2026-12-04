// React layer of the tabs. Bundled into the 'use client' file
// (re-exported from client.tsx): it holds state, context and keyboard handling. The markup is the same as plain
// HTML with tabs.css: .ivn-tabs > .ivn-tabs-scroll > .ivn-tabs-list[role=tablist] > button.ivn-tab[role=tab] >
// .ivn-tab-label, then every .ivn-tabs-panel (unselected ones hidden, all rendered so the server HTML has every
// panel and state inside a panel is kept). Automatic activation (APG): Left / Right move focus and select at
// once, wrapping; Home / End go to the first / last; disabled tabs are skipped; RTL flips Left and Right.
// The enabled tabs are read from the DOM in document order, so tabs need no registration for the keyboard; each
// Tab only records its value under its id, so a key press can map the focused button back to a value.

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** `responsive` (default): follows the type context (editorial md 48px, product sm 40px). `md`/`sm` lock it. */
export type TabsSize = 'responsive' | 'md' | 'sm';

interface TabsContextValue {
  base: string;
  selected: string | undefined;
  select: (value: string) => void;
  /** id -> value of every Tab, filled after mount (for the keyboard and the defaultValue fallback). */
  values: Map<string, string>;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs(part: string): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error(`[@ivn/foundations] <${part}> must be inside <Tabs>.`);
  return ctx;
}

/** A short stable hash, so values that only differ in unsafe characters still get different ids. */
function hash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** The id part for a value: [A-Za-z0-9_-] kept; anything else becomes '-' plus a hash of the original value. */
function idPart(value: string): string {
  const safe = value.replace(/[^A-Za-z0-9_-]/g, '-');
  return safe === value && value !== '' ? value : `${safe}-${hash(value)}`;
}

const tabId = (base: string, value: string) => `${base}-tab-${idPart(value)}`;
const panelId = (base: string, value: string) => `${base}-panel-${idPart(value)}`;

const isDev = () => !(typeof process !== 'undefined' && process.env?.NODE_ENV === 'production');

type Owned = 'children' | 'defaultValue' | 'defaultChecked' | 'onChange';

export type TabsProps = Omit<HTMLAttributes<HTMLDivElement>, Owned> &
  (
    | {
        /** The tab selected first (uncontrolled). Make it the most used tab, usually the first. */
        defaultValue: string;
        value?: never;
      }
    | {
        /** The selected tab (controlled): change it from `onValueChange`. */
        value: string;
        defaultValue?: never;
      }
  ) & {
    /** Called with the value of the tab the user selects (click, arrow keys, Home, End). */
    onValueChange?: (value: string) => void;
    /** Default `'responsive'` (no `data-size`). */
    size?: TabsSize;
    /** `TabList` first, then one `TabPanel` per `Tab`. */
    children: ReactNode;
    className?: string;
    ref?: Ref<HTMLDivElement>;
  };

/** Several equal views of one topic in one place (ARIA tabs, automatic activation). */
export function Tabs({
  defaultValue,
  value,
  onValueChange,
  size = 'responsive',
  className,
  children,
  ref,
  ...rest
}: TabsProps) {
  const base = useId();
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const selected = controlled ? value : inner;
  const values = useRef(new Map<string, string>()).current;
  const root = useRef<HTMLDivElement | null>(null);

  const select = (next: string) => {
    if (next === selected) return;
    if (!controlled) setInner(next);
    onValueChange?.(next);
  };

  // defaultValue that names a disabled or missing tab: warn, and use the first enabled tab (after mount, from
  // the DOM). Tab effects run before this one, so `values` is filled.
  useEffect(() => {
    if (controlled || inner === undefined) return;
    const list = root.current?.querySelector('[role="tablist"]');
    const mine = root.current?.ownerDocument.getElementById(tabId(base, inner));
    const ok = mine instanceof HTMLButtonElement && list?.contains(mine) && !mine.disabled;
    if (ok) return;
    const first = list?.querySelector<HTMLButtonElement>('[role="tab"]:not(:disabled)');
    const fallback = first ? values.get(first.id) : undefined;
    if (isDev())
      console.warn(
        `[@ivn/foundations] <Tabs defaultValue="${inner}"> names no enabled tab; using ${fallback === undefined ? 'none' : `"${fallback}"`}.`,
      );
    if (fallback !== undefined) setInner(fallback);
    // Only on mount: later the user's choice holds.
  }, []);

  const setRef = (el: HTMLDivElement | null) => {
    root.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };

  return (
    <TabsContext.Provider value={{ base, selected, select, values }}>
      <div
        {...rest}
        ref={setRef}
        className={cx('ivn-tabs', className)}
        data-size={size === 'responsive' ? undefined : size}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export type TabListProps = (
  | {
      /** The accessible name of the list (what is being chosen), for example "Code samples by language". */
      label: string;
      labelledBy?: never;
    }
  | {
      /** The id of a visible heading that names the list. */
      labelledBy: string;
      label?: never;
    }
) & {
  /** The `Tab` elements. */
  children: ReactNode;
  /** Class names for `.ivn-tabs-list` (layout only). */
  className?: string;
};

/** The row of tabs inside its horizontal scroller. Handles the arrow keys, Home and End. */
export function TabList({ label, labelledBy, className, children }: TabListProps) {
  const { selected, select, values } = useTabs('TabList');
  const scroller = useRef<HTMLDivElement | null>(null);

  // On mount: a selected tab outside the scroller's view is scrolled into it, moving the scroller only (never
  // scrollIntoView, which can scroll the page too).
  useEffect(() => {
    const box = scroller.current;
    const tab = box?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!box || !tab) return;
    const pad = parseFloat(getComputedStyle(box).scrollPaddingInlineStart) || 0;
    const b = box.getBoundingClientRect();
    const t = tab.getBoundingClientRect();
    if (t.right > b.right - pad) box.scrollLeft += t.right - (b.right - pad);
    else if (t.left < b.left + pad) box.scrollLeft -= b.left + pad - t.left;
    // Only on mount (and when the first selection arrives from the defaultValue fallback).
  }, [selected === undefined]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = event.currentTarget;
    const tabs = [...list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')];
    const i = tabs.indexOf(event.target as HTMLButtonElement);
    if (i < 0) return;
    const rtl = getComputedStyle(list).direction === 'rtl';
    const n = tabs.length;
    let next: HTMLButtonElement | undefined;
    if (event.key === 'ArrowRight') next = tabs[(i + (rtl ? -1 : 1) + n) % n];
    else if (event.key === 'ArrowLeft') next = tabs[(i + (rtl ? 1 : -1) + n) % n];
    else if (event.key === 'Home') next = tabs[0];
    else if (event.key === 'End') next = tabs[n - 1];
    if (!next) return;
    event.preventDefault();
    next.focus();
    const v = values.get(next.id);
    if (v !== undefined) select(v);
  };

  return (
    <div className="ivn-tabs-scroll" ref={scroller}>
      <div
        className={cx('ivn-tabs-list', className)}
        role="tablist"
        aria-label={label}
        aria-labelledby={labelledBy}
        onKeyDown={onKeyDown}
      >
        {children}
      </div>
    </div>
  );
}

export type TabProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'role' | 'value' | 'id' | 'tabIndex' | 'children' | 'aria-selected' | 'aria-controls'
> & {
  /** Unique within one `Tabs`; the `TabPanel` with the same value is its panel. */
  value: string;
  /** A short label (one or two words). */
  children: ReactNode;
  /** Native `disabled`: not clickable and skipped by the arrow keys, Home and End. Prefer leaving the tab out. */
  disabled?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
};

/** One tab: `button.ivn-tab[role=tab]` with roving tabindex. A click selects it. */
export function Tab({ value, children, disabled, className, onClick, ref, ...rest }: TabProps) {
  const { base, selected, select, values } = useTabs('Tab');
  const id = tabId(base, value);
  const on = selected === value;
  useEffect(() => {
    values.set(id, value);
    return () => {
      values.delete(id);
    };
  }, [values, id, value]);
  const click = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented && !disabled) select(value);
  };
  return (
    <button
      {...rest}
      ref={ref}
      type="button"
      role="tab"
      id={id}
      className={cx('ivn-tab', className)}
      aria-selected={on}
      aria-controls={panelId(base, value)}
      tabIndex={on ? 0 : -1}
      disabled={disabled}
      onClick={click}
    >
      <span className="ivn-tab-label">{children}</span>
    </button>
  );
}

export type TabPanelProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'id' | 'role' | 'hidden' | 'tabIndex' | 'children' | 'aria-labelledby'
> & {
  /** The value of its `Tab`. */
  value: string;
  children?: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/** The panel of one tab. Always rendered; `hidden` while its tab is not selected. Focusable (Tab from the list). */
export function TabPanel({ value, children, className, ref, ...rest }: TabPanelProps) {
  const { base, selected } = useTabs('TabPanel');
  return (
    <div
      {...rest}
      ref={ref}
      className={cx('ivn-tabs-panel ivn-focus-ripple', className)}
      role="tabpanel"
      id={panelId(base, value)}
      aria-labelledby={tabId(base, value)}
      tabIndex={0}
      hidden={selected !== value}
    >
      {children}
    </div>
  );
}
