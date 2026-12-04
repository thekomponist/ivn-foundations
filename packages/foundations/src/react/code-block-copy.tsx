// The copy button of CodeBlock.
// Re-exported from client.tsx, so it lands in the 'use client' bundle; CodeBlock (a server component) renders it in
// its bar. Not part of the public API in v0.1. The Clipboard API only, no dependency.
// Three labels (idle, done, error) are stacked in one grid cell by code-block.css A6; the inactive two are
// visibility: hidden, so the button keeps the width of the longest one and its name is the visible label.

import { useEffect, useRef, useState } from 'react';
import { CheckIcon, CircleAlertIcon, CopyIcon } from '../icons/icons.generated';

/** The three button texts. Defaults: 'Copy', 'Copied', "Couldn't copy". */
export interface CodeBlockCopyLabels {
  copy?: string;
  copied?: string;
  failed?: string;
}

export interface CodeBlockCopyProps {
  /** The text written to the clipboard (CodeBlock passes its children without trailing new lines). */
  text: string;
  labels?: CodeBlockCopyLabels;
  /** The id of the block title (`aria-describedby`), so several "Copy" buttons on one page can be told apart. */
  describedBy?: string;
}

type CopyState = 'idle' | 'done' | 'error';

/** How long "Copied" / "Couldn't copy" stays before the button returns to idle (behaviour, not motion). */
export const COPY_RESET_MS = 2000;

export function CodeBlockCopy({ text, labels, describedBy }: CodeBlockCopyProps) {
  const copy = labels?.copy ?? 'Copy';
  const copied = labels?.copied ?? 'Copied';
  const failed = labels?.failed ?? "Couldn't copy";
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const show = (next: CopyState) => {
    if (!mounted.current) return;
    // A second click while a message shows starts the 2000ms again.
    clearTimeout(timer.current);
    setState(next);
    timer.current = setTimeout(() => setState('idle'), COPY_RESET_MS);
  };

  const onClick = () => {
    const clipboard = typeof navigator === 'undefined' ? undefined : navigator.clipboard;
    if (!clipboard || typeof clipboard.writeText !== 'function') {
      show('error');
      return;
    }
    let pending: Promise<void>;
    try {
      pending = clipboard.writeText(text);
    } catch {
      show('error');
      return;
    }
    pending.then(
      () => show('done'),
      () => show('error'),
    );
  };

  return (
    <>
      <button
        type="button"
        className="ivn-button ivn-focus-ripple ivn-code-block-copy"
        data-variant="ghost"
        data-size="sm"
        data-copy-state={state}
        aria-describedby={describedBy}
        onClick={onClick}
      >
        <span className="ivn-button-label">
          <span data-copy-show="idle">
            <span className="ivn-button-icon" aria-hidden="true">
              <CopyIcon />
            </span>
            {copy}
          </span>
          <span data-copy-show="done">
            <span className="ivn-button-icon" aria-hidden="true">
              <CheckIcon />
            </span>
            {copied}
          </span>
          <span data-copy-show="error">
            <span className="ivn-button-icon" aria-hidden="true">
              <CircleAlertIcon />
            </span>
            {failed}
          </span>
        </span>
      </button>
      <span className="ivn-visually-hidden" role="status">
        {state === 'done' ? copied : state === 'error' ? failed : ''}
      </span>
    </>
  );
}
