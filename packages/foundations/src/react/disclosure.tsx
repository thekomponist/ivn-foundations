// React layer of the disclosure. The markup is the same as
// plain HTML with disclosure.css: <details class="ivn-disclosure"> > <summary class="ivn-disclosure-summary
// ivn-focus-ripple"> > label + chevron-down, then <div class="ivn-disclosure-content">. The browser opens and
// closes it (Enter, Space, click, find in page) and gives the summary its button role and expanded state.
// No hooks and no 'use client': it renders in a server component. The toggle handler is only attached when
// onOpenChange is given (a function cannot come from a server component anyway).

import type { DetailsHTMLAttributes, ReactNode, Ref, SyntheticEvent } from 'react';
import { ChevronDownIcon } from '../icons/icons.generated';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** `responsive` (default): follows the type context (editorial md 48px, product sm 40px). `md`/`sm` lock it. */
export type DisclosureSize = 'responsive' | 'md' | 'sm';

export type DisclosureProps = Omit<DetailsHTMLAttributes<HTMLDetailsElement>, 'children' | 'open' | 'onToggle'> & {
  /** The summary text (`.ivn-disclosure-label`). Phrasing only: no heading, link or button inside. */
  summary: ReactNode;
  /** The content shown when open (`.ivn-disclosure-content`). */
  children?: ReactNode;
  /**
   * Open on the first render (default `false`). After that the browser holds the state: a re-render with the
   * same prop does not reopen or close it.
   */
  defaultOpen?: boolean;
  /** Controlled mode: wins over `defaultOpen`. Always pair it with `onOpenChange`. */
  open?: boolean;
  /** Called from the native `toggle` event with the new state (`event.currentTarget.open`). */
  onOpenChange?: (open: boolean) => void;
  /** Default `'responsive'` (no `data-size`). */
  size?: DisclosureSize;
  /** Class names for the `<details>` (layout only). */
  className?: string;
  ref?: Ref<HTMLDetailsElement>;
};

/** One section that opens and closes, on native `<details>` / `<summary>`. */
export function Disclosure({
  summary,
  children,
  defaultOpen = false,
  open,
  onOpenChange,
  size = 'responsive',
  className,
  ref,
  ...rest
}: DisclosureProps) {
  const onToggle = onOpenChange
    ? (event: SyntheticEvent<HTMLDetailsElement>) => onOpenChange(event.currentTarget.open)
    : undefined;
  return (
    <details
      {...rest}
      ref={ref}
      className={cx('ivn-disclosure', className)}
      data-size={size === 'responsive' ? undefined : size}
      open={(open ?? defaultOpen) || undefined}
      onToggle={onToggle}
    >
      <summary className="ivn-disclosure-summary ivn-focus-ripple">
        <span className="ivn-disclosure-label">{summary}</span>
        <ChevronDownIcon className="ivn-disclosure-icon" />
      </summary>
      <div className="ivn-disclosure-content">{children}</div>
    </details>
  );
}
