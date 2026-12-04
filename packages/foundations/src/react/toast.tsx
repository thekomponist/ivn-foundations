// React layer of the toast. Bundled into the 'use client' file
// (re-exported from client.tsx): it holds state, context, timers and document listeners. The markup is the same as
// plain HTML with toast.css: <section class="ivn-toaster" aria-label data-type-context="product"> >
// <ol class="ivn-toast-list" aria-live="polite"> > <li class="ivn-toast" data-surface="plate" [data-tone]> with the
// tone icon, the body (title, description, one outline action) and the ghost IconButton close.
// The toaster is rendered by the provider on the first render (also on the server), so the live region exists
// before the first message. It is not a popover and not a portal: position fixed with z.toast, after `children`.
// The logic: a queue, at most 3 shown (2 at 640px and below), one timer per message that pauses while the pointer or focus is in the toaster or the
// tab is hidden and resumes from what is left, danger and action messages never time out, Escape closes the
// message that holds focus, and messages wait while a modal <dialog> is open.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, XIcon } from '../icons/icons.generated';
import { Button, IconButton } from './button';

const isDev = () => !(typeof process !== 'undefined' && process.env?.NODE_ENV === 'production');

/** Default time on screen for a message that may close by itself. */
const DEFAULT_DURATION = 8000;
/** setTimeout runs at once above this; longer durations count as "never". */
const MAX_TIMEOUT = 2_147_483_647;

/** What the message means: `neutral` (default), `success`, or `danger` (failures; never closes by itself). */
export type ToastTone = 'neutral' | 'success' | 'danger';

export interface ToastOptions {
  /** One sentence that names the result in words ("Export failed."). Required, plain text. */
  title: string;
  /** One sentence with the cause or the consequence. Plain text. */
  description?: string;
  /** Default `neutral`. */
  tone?: ToastTone;
  /**
   * At most one action (an outline button, "Urungkan", "Coba lagi"). It must also be possible somewhere else on
   * the page. A click runs `onClick`, then closes the message. A message with an action never closes by itself.
   */
  action?: { label: string; onClick: () => void };
  /** Time on screen in ms for this message, instead of the provider `duration`. Ignored for danger or action. */
  duration?: number;
  /** A message with the same id that is still shown or waiting is not added twice. */
  id?: string;
}

export interface ToastApi {
  /** Adds a message (shown now, or queued) and returns its id. */
  show(options: ToastOptions): string;
  /** Closes a shown message or drops a waiting one. */
  dismiss(id: string): void;
  /** Closes every shown message and empties the queue. */
  dismissAll(): void;
}

export interface ToastProviderProps {
  /** The name of the toaster region. Default "Notifications"; write it in the product language ("Notifikasi"). */
  label?: string;
  /** The `aria-label` of every close button. Default "Dismiss notification". */
  closeLabel?: string;
  /** Time on screen in ms for messages that may close by themselves. Default 8000; `Infinity` turns it off. */
  duration?: number;
  children?: ReactNode;
}

interface Item {
  id: string;
  tone: ToastTone;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  /** Neutral or success without an action: may close by itself, and may make room for a new message. */
  timed: boolean;
  /** ms left on screen; null = no timer (danger, action, or an infinite duration). */
  remaining: number | null;
  started: number;
  timer: ReturnType<typeof setTimeout> | null;
}

const ToastContext = createContext<ToastApi | null>(null);

/** The toast API of the nearest ToastProvider. Client components only. */
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('[@ivn/foundations] useToast() must be used inside <ToastProvider>.');
  return ctx;
}

const ICONS = { neutral: InfoIcon, success: CircleCheckIcon, danger: CircleAlertIcon } as const;

/** 3 shown, 2 on phones (<= 640px), read when a message is added. */
function maxShown() {
  if (typeof matchMedia !== 'function') return 3;
  return matchMedia('(max-width: 640px)').matches ? 2 : 3;
}

/** A modal <dialog> makes the toaster inert, so messages wait */
function modalOpen() {
  try {
    return Boolean(document.querySelector('dialog:modal'));
  } catch {
    // No :modal support (old engines): an open dialog counts.
    return Boolean(document.querySelector('dialog[open]'));
  }
}

const finite = (ms: number | undefined): number | null =>
  typeof ms === 'number' && Number.isFinite(ms) && ms >= 0 && ms <= MAX_TIMEOUT ? ms : null;

/**
 * Renders `children`, then the toaster (an empty live region until the first message). Put it once, right inside
 * <body>, outside nested themed sections and outside elements with transform, filter or contain.
 */
export function ToastProvider({
  label = 'Notifications',
  closeLabel = 'Dismiss notification',
  duration = DEFAULT_DURATION,
  children,
}: ToastProviderProps) {
  const [items, setItems] = useState<Item[]>([]);
  const regionRef = useRef<HTMLElement | null>(null);
  const shown = useRef<Item[]>([]);
  const queue = useRef<Item[]>([]);
  const nodes = useRef(new Map<string, HTMLLIElement>());
  const ready = useRef(false);
  const hover = useRef(false);
  const focusIn = useRef(false);
  const lastOutside = useRef<HTMLElement | null>(null);
  const counter = useRef(0);
  const durationRef = useRef(duration);
  durationRef.current = duration;

  const commit = useCallback(() => setItems([...shown.current]), []);

  const paused = () =>
    hover.current || focusIn.current || (typeof document !== 'undefined' && document.visibilityState === 'hidden');

  const startTimer = useCallback((item: Item) => {
    if (item.remaining === null || item.timer || paused()) return;
    item.started = Date.now();
    item.timer = setTimeout(() => remove(item), item.remaining);
  }, []);

  const pauseAll = useCallback(() => {
    for (const item of shown.current) {
      if (!item.timer) continue;
      clearTimeout(item.timer);
      item.timer = null;
      item.remaining = Math.max(0, (item.remaining ?? 0) - (Date.now() - item.started));
    }
  }, []);

  const resumeAll = useCallback(() => {
    if (!paused()) for (const item of shown.current) startTimer(item);
  }, [startTimer]);

  /**
   * Shows waiting messages while there is room and no modal dialog. Filling a free place
   * never closes anything. Only `show()` (`evictOne`) may close ONE timed message, and only one that was
   * already shown before that call, so a message just promoted from the queue is never closed at once.
   */
  const flush = useCallback(
    (evictOne = false) => {
      if (!ready.current || modalOpen()) return;
      const before = [...shown.current];
      let changed = false;
      const fill = () => {
        while (queue.current.length && shown.current.length < maxShown()) {
          const next = queue.current.shift() as Item;
          shown.current.push(next);
          startTimer(next);
          changed = true;
        }
      };
      fill();
      if (evictOne && queue.current.length) {
        const oldest = before.find((x) => x.timed && shown.current.includes(x));
        if (oldest) {
          drop(oldest);
          changed = true;
          fill();
        } // else every earlier message waits to be closed: the rest stays queued
      }
      if (changed) commit();
    },
    [commit, startTimer],
  );

  /** Takes a shown message out. When it holds focus, focus moves first */
  function drop(item: Item) {
    const at = shown.current.indexOf(item);
    if (at === -1) return;
    if (item.timer) clearTimeout(item.timer);
    item.timer = null;
    shown.current.splice(at, 1);
    const node = nodes.current.get(item.id);
    if (node && typeof document !== 'undefined' && node.contains(document.activeElement)) {
      // The newer message, else the older one, else the element focused before entering the toaster.
      const near = shown.current[at] ?? shown.current[at - 1];
      const target = near
        ? nodes.current.get(near.id)?.querySelector<HTMLElement>('.ivn-toast-close')
        : lastOutside.current?.isConnected
          ? lastOutside.current
          : null;
      target?.focus();
    }
  }

  function remove(item: Item) {
    if (!shown.current.includes(item)) return;
    drop(item);
    commit();
    flush();
  }

  const api = useMemo<ToastApi>(
    () => ({
      show(options) {
        const id = options.id ?? `ivn-toast-${++counter.current}`;
        if ([...shown.current, ...queue.current].some((x) => x.id === id)) return id;
        const tone: ToastTone = options.tone === 'success' || options.tone === 'danger' ? options.tone : 'neutral';
        const timed = tone !== 'danger' && !options.action;
        if (isDev()) {
          if (!options.title?.trim()) console.warn('[@ivn/foundations] toast.show() without a title. Name the result.');
          if (!timed && options.duration !== undefined)
            console.warn(
              '[@ivn/foundations] toast.show({ duration }) is ignored for a danger message or a message with an action: it waits to be closed.',
            );
        }
        queue.current.push({
          id,
          tone,
          title: options.title,
          description: options.description,
          action: options.action,
          timed,
          remaining: timed ? finite(options.duration ?? durationRef.current) : null,
          started: 0,
          timer: null,
        });
        flush(true);
        return id;
      },
      dismiss(id) {
        const waiting = queue.current.findIndex((x) => x.id === id);
        if (waiting !== -1) queue.current.splice(waiting, 1);
        const item = shown.current.find((x) => x.id === id);
        if (item) remove(item);
      },
      dismissAll() {
        queue.current = [];
        for (const item of [...shown.current]) drop(item);
        commit();
      },
    }),
    // remove and drop only read refs; flush and commit are stable (no react-hooks lint plugin here).
    [flush, commit],
  );

  // Messages sent before mount (an effect on page load) wait one frame after mount ("React", wilayah live).
  useEffect(() => {
    const raf =
      typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (f: () => void) => setTimeout(f, 16);
    const cancel = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : clearTimeout;
    const handle = raf(() => {
      ready.current = true;
      flush();
    }) as number;
    return () => {
      ready.current = false;
      cancel(handle);
    };
  }, [flush]);

  // Pause and resume, Escape, modal dialogs.
  useEffect(() => {
    const region = regionRef.current;
    if (!region) return;
    const enter = () => {
      hover.current = true;
      pauseAll();
    };
    const leave = () => {
      hover.current = false;
      resumeAll();
    };
    const focusin = (e: FocusEvent) => {
      const from = e.relatedTarget;
      if (from instanceof HTMLElement && !region.contains(from)) lastOutside.current = from;
      focusIn.current = true;
      pauseAll();
    };
    const focusout = (e: FocusEvent) => {
      const to = e.relatedTarget;
      if (!(to instanceof Node) || !region.contains(to)) {
        focusIn.current = false;
        resumeAll();
      }
    };
    const keydown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !(e.target instanceof Element)) return;
      const li = e.target.closest('.ivn-toast');
      const item = shown.current.find((x) => nodes.current.get(x.id) === li);
      if (!item) return;
      e.preventDefault();
      remove(item);
    };
    const visibility = () => (paused() ? pauseAll() : resumeAll());
    // `close` does not bubble: listen in the capture phase; the dialog leaves :modal before it fires.
    let closeTimer: ReturnType<typeof setTimeout> | undefined;
    const close = () => {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => flush(), 0);
    };
    region.addEventListener('pointerenter', enter);
    region.addEventListener('pointerleave', leave);
    region.addEventListener('focusin', focusin);
    region.addEventListener('focusout', focusout);
    region.addEventListener('keydown', keydown);
    document.addEventListener('visibilitychange', visibility);
    document.addEventListener('close', close, true);
    return () => {
      region.removeEventListener('pointerenter', enter);
      region.removeEventListener('pointerleave', leave);
      region.removeEventListener('focusin', focusin);
      region.removeEventListener('focusout', focusout);
      region.removeEventListener('keydown', keydown);
      document.removeEventListener('visibilitychange', visibility);
      document.removeEventListener('close', close, true);
      clearTimeout(closeTimer);
    };
    // remove only reads refs; the other callbacks are stable.
  }, [flush, pauseAll, resumeAll]);

  // Focus that fell to <body> with a removed message (no focusout fires): the toaster no longer holds it.
  useLayoutEffect(() => {
    const region = regionRef.current;
    if (focusIn.current && region && !region.contains(document.activeElement)) {
      focusIn.current = false;
      resumeAll();
    }
  }, [items, resumeAll]);

  // Clear every timer on unmount.
  useEffect(
    () => () => {
      for (const item of shown.current) if (item.timer) clearTimeout(item.timer);
    },
    [],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <section ref={regionRef} className="ivn-toaster" aria-label={label} data-type-context="product">
        <ol className="ivn-toast-list" aria-live="polite">
          {items.map((item) => {
            const Icon = ICONS[item.tone];
            return (
              <li
                key={item.id}
                ref={(node) => {
                  if (node) nodes.current.set(item.id, node);
                  else nodes.current.delete(item.id);
                }}
                className="ivn-toast"
                data-surface="plate"
                data-tone={item.tone === 'neutral' ? undefined : item.tone}
              >
                <span className="ivn-toast-icon" aria-hidden="true">
                  <Icon />
                </span>
                <div className="ivn-toast-body">
                  <p className="ivn-toast-title">{item.title}</p>
                  {item.description ? <p className="ivn-toast-description">{item.description}</p> : null}
                  {item.action ? (
                    <div className="ivn-toast-actions">
                      <Button
                        onClick={() => {
                          item.action?.onClick();
                          remove(item);
                        }}
                      >
                        {item.action.label}
                      </Button>
                    </div>
                  ) : null}
                </div>
                <IconButton
                  className="ivn-toast-close"
                  icon={<XIcon />}
                  label={closeLabel}
                  onClick={() => remove(item)}
                />
              </li>
            );
          })}
        </ol>
      </section>
    </ToastContext.Provider>
  );
}
