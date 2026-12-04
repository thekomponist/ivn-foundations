// React layer of the dialog. Bundled into the
// 'use client' file (re-exported from client.tsx): it holds state, context, a portal and effects. The markup is the
// same as plain HTML with dialog.css: <dialog class="ivn-dialog" data-surface="plate" data-type-context="product"
// [data-size] aria-labelledby [aria-describedby]> > .ivn-dialog-header (h2 title + ghost IconButton "close"),
// the description, the children, and a .ivn-dialog-footer.
// The browser does the hard parts: showModal() puts the dialog in the top layer and makes the rest of the page
// inert, Escape closes it, focus goes back to the element focused before. No role, no aria-modal, no JavaScript
// focus trap. Every way of closing (Escape, the close button, DialogClose, a
// <form method="dialog"> submit) ends in the native `close` event, which is the one place that calls
// onOpenChange(false); closing from outside (open={false}) calls dialog.close() and no onOpenChange.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type DialogHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
  type SyntheticEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { XIcon } from '../icons/icons.generated';
import { Button, IconButton, type ButtonProps } from './button';
import { Heading, Text } from './typography';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

const isDev = () => !(typeof process !== 'undefined' && process.env?.NODE_ENV === 'production');

/** Maximum inline size: `sm` 400px (confirmations), `md` 560px (default, short forms), `lg` 720px. */
export type DialogSize = 'sm' | 'md' | 'lg';

interface DialogContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** The mounted <dialog> element (set by DialogContent). */
  dialogRef: RefObject<HTMLDialogElement | null>;
}

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialog(part: string): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error(`[@ivn/foundations] <${part}> must be inside <Dialog>.`);
  return ctx;
}

/** Closes the native dialog; its `close` event then updates the state (one onOpenChange(false)). */
function closeNative(ctx: DialogContextValue) {
  const dialog = ctx.dialogRef.current;
  if (dialog?.open) dialog.close();
  else ctx.setOpen(false);
}

export interface DialogProps {
  /** Open or not (controlled). Change it from `onOpenChange`. */
  open?: boolean;
  /**
   * Called with `true` when DialogTrigger is clicked and with `false` once when the dialog closes (Escape, the
   * close button, DialogClose, a `<form method="dialog">` submit). Not called when `open` changes from outside.
   */
  onOpenChange?: (open: boolean) => void;
  /** Open on mount (uncontrolled). Default `false`. Never open a dialog without a user action. */
  defaultOpen?: boolean;
  children?: ReactNode;
}

/** The context of one modal dialog: DialogTrigger, DialogContent, DialogClose. Renders no element of its own. */
export function Dialog({ open: controlled, onOpenChange, defaultOpen = false, children }: DialogProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const isControlled = controlled !== undefined;
  const open = isControlled ? controlled : uncontrolled;
  const openRef = useRef(open);
  openRef.current = open;
  const changeRef = useRef(onOpenChange);
  changeRef.current = onOpenChange;
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const setOpen = useCallback(
    (next: boolean) => {
      if (openRef.current === next) return;
      openRef.current = next;
      if (!isControlled) setUncontrolled(next);
      changeRef.current?.(next);
    },
    [isControlled],
  );

  return <DialogContext.Provider value={{ open, setOpen, dialogRef }}>{children}</DialogContext.Provider>;
}

type ButtonPropsWithoutType = ButtonProps extends infer P ? (P extends unknown ? Omit<P, 'type'> : never) : never;

/** All Button props except `type`; the click opens the dialog (unless the handler calls preventDefault). */
export type DialogTriggerProps = ButtonPropsWithoutType & { type?: never };

/** The button that opens the dialog: a Button. Focus comes back to it when the dialog closes. */
export function DialogTrigger({ onClick, ...rest }: DialogTriggerProps) {
  const ctx = useDialog('DialogTrigger');
  const props = rest as ButtonProps;
  return (
    <Button
      {...props}
      type="button"
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) ctx.setOpen(true);
      }}
    />
  );
}

/** All Button props except `type`; the click closes the dialog (unless the handler calls preventDefault). */
export type DialogCloseProps = ButtonPropsWithoutType & { type?: never };

/** A button that closes the dialog, usually the ghost "Cancel" in the footer. */
export function DialogClose({ onClick, ...rest }: DialogCloseProps) {
  const ctx = useDialog('DialogClose');
  const props = rest as ButtonProps;
  return (
    <Button
      {...props}
      type="button"
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) closeNative(ctx);
      }}
    />
  );
}

type OwnedAttrs =
  'title' | 'open' | 'children' | 'role' | 'aria-modal' | 'aria-labelledby' | 'aria-describedby' | 'aria-label';

export type DialogContentProps = Omit<DialogHTMLAttributes<HTMLDialogElement>, OwnedAttrs> & {
  /** The dialog name (required, not empty): a question or a task that names its object ("Delete this project?"). */
  title: ReactNode;
  /** One short sentence under the title (aria-describedby), such as the consequence of the action. */
  description?: ReactNode;
  /** Default `md`. */
  size?: DialogSize;
  /** The `aria-label` of the close button. Default "Close"; write it in the product language. */
  closeLabel?: string;
  /**
   * Focused right after showModal(). Without it the browser focuses the first focusable element: the close
   * button. Use it for Cancel in a dangerous confirmation and for the first field of a form.
   */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Focused after the dialog closes, when the element that opened it is gone (a deleted row, for example). */
  returnFocusRef?: RefObject<HTMLElement | null>;
  children?: ReactNode;
  ref?: Ref<HTMLDialogElement>;
  role?: never;
  'aria-modal'?: never;
  'aria-labelledby'?: never;
  'aria-describedby'?: never;
  'aria-label'?: never;
};

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
}

const isEmpty = (node: ReactNode) =>
  node === null || node === undefined || node === false || (typeof node === 'string' && !node.trim());

/**
 * The modal dialog itself, rendered after mount through a portal into document.body (so it takes the theme of
 * <html>). Nothing is rendered on the server: a closed dialog is not shown and showModal() needs
 * the browser.
 */
export function DialogContent({
  title,
  description,
  size = 'md',
  closeLabel = 'Close',
  initialFocusRef,
  returnFocusRef,
  className,
  children,
  ref,
  onClose,
  ...rest
}: DialogContentProps) {
  const ctx = useDialog('DialogContent');
  const { open, dialogRef } = ctx;
  const base = useId();
  const titleId = `${base}-title`;
  const descriptionId = `${base}-description`;
  const [mounted, setMounted] = useState(false);
  const focusRef = useRef(initialFocusRef);
  focusRef.current = initialFocusRef;

  useEffect(() => setMounted(true), []);

  if (isEmpty(title) && isDev()) {
    console.warn('[@ivn/foundations] <DialogContent title=""> has no name. Give every dialog a title.');
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!mounted || !dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      focusRef.current?.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, mounted, dialogRef]);

  const setRef = useCallback(
    (node: HTMLDialogElement | null) => {
      dialogRef.current = node;
      assignRef(ref, node);
    },
    [dialogRef, ref],
  );

  const handleClose = (event: SyntheticEvent<HTMLDialogElement>) => {
    onClose?.(event);
    ctx.setOpen(false);
    const back = returnFocusRef?.current;
    if (back?.isConnected) back.focus();
  };

  if (!mounted) return null;
  return createPortal(
    <dialog
      {...rest}
      ref={setRef}
      className={cx('ivn-dialog', className)}
      data-surface="plate"
      data-type-context="product"
      data-size={size === 'sm' || size === 'lg' ? size : undefined}
      aria-labelledby={titleId}
      aria-describedby={isEmpty(description) ? undefined : descriptionId}
      onClose={handleClose}
    >
      <div className="ivn-dialog-header">
        <Heading level={2} size={3} className="ivn-dialog-title" id={titleId}>
          {title}
        </Heading>
        <IconButton className="ivn-dialog-close" icon={<XIcon />} label={closeLabel} onClick={() => closeNative(ctx)} />
      </div>
      {isEmpty(description) ? null : <Text id={descriptionId}>{description}</Text>}
      {children}
    </dialog>,
    document.body,
  );
}

export interface DialogFooterProps {
  /** The actions, main action first, then Cancel (at most one solid button; none in a dangerous dialog). */
  children?: ReactNode;
  className?: string;
}

/** The action row: left aligned, stacked full width on phones (<= 640px). */
export function DialogFooter({ children, className }: DialogFooterProps) {
  return <div className={cx('ivn-dialog-footer', className)}>{children}</div>;
}
