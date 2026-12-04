// React layer of the button. The markup is the same as plain
// HTML with button.css: <button class="ivn-button ivn-focus-ripple"> or <a href class="ivn-button ...">,
// data-* attributes for variant, tone, size and width, and child spans for the label, icons and spinner.
// No hooks, so these work in Next.js server components. Exception: `loading` attaches a click handler (it
// stops the click and the form submit), and React cannot send a handler from a server component, so a
// loading button belongs in a client component (loading is client state anyway).
// Icons: XIcon and the others from @ivn/foundations/icons, or any SVG with currentColor. Give them no
// size or label: the button sizes the icon and names itself.

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ElementType, MouseEvent, ReactNode, Ref } from 'react';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** How much ink: `outline` (default), `ghost`, or `solid` (one per view, always the primary role). */
export type ButtonVariant = 'outline' | 'ghost' | 'solid';
/** What it means: `neutral` (default), `primary`, or `danger` (only for deleting or discarding data). */
export type ButtonTone = 'neutral' | 'primary' | 'danger';
/** `responsive` (default): follows the type context (editorial md 48px, product sm 40px). `md`/`sm` lock it. */
export type ButtonSize = 'responsive' | 'md' | 'sm';

/**
 * Variant and tone together. `solid` always uses the primary role: it takes no tone other than `primary`
 * (a neutral solid would be a second filled button, a danger solid has no hover token yet).
 */
type ButtonLook = { variant?: 'outline' | 'ghost'; tone?: ButtonTone } | { variant: 'solid'; tone?: 'primary' };

interface ButtonCommon {
  size?: ButtonSize;
  /** An icon before the label, e.g. `<PlusIcon />` from @ivn/foundations/icons. Wrapped in a hidden span. */
  iconStart?: ReactNode;
  /** An icon after the label, e.g. `<ArrowRightIcon />`. Wrapped in a hidden span. */
  iconEnd?: ReactNode;
  /** 100% of the container (`data-width="full"`). */
  fullWidth?: boolean;
}

type ButtonType = 'button' | 'submit' | 'reset';

type NativeButton = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'color' | 'disabled' | 'children'>;

export type ButtonProps = NativeButton &
  ButtonCommon &
  ButtonLook & {
    /** The label: a short verb in sentence case. */
    children: ReactNode;
    /**
     * While an action runs: `aria-disabled="true"`, `data-loading` and a spinner in place of `iconStart`.
     * The button stays focusable; a click (or Enter or Space) calls `preventDefault()` and not `onClick`.
     */
    loading?: boolean;
    /** Native `disabled`: not focusable, no clicks. Wins over `loading`. */
    disabled?: boolean;
    /** Default `'button'`, so a button in a form never submits it by accident. */
    type?: ButtonType;
    ref?: Ref<HTMLButtonElement>;
  };

type NativeAnchor = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'color' | 'type' | 'children'>;

export type ButtonLinkProps = NativeAnchor &
  ButtonCommon &
  ButtonLook & {
    href: string;
    /** The label: where the link goes ("Get started", "Sign up"). */
    children: ReactNode;
    /**
     * A router link component to render instead of `<a>` (for example `next/link`). It receives the same
     * class, data attributes and props, and must render an `<a href>`.
     */
    as?: ElementType;
    /** A link has no disabled or loading state, and no button type. */
    disabled?: never;
    loading?: never;
    type?: never;
    ref?: Ref<HTMLAnchorElement>;
  };

export type IconButtonProps = Omit<NativeButton, 'aria-label'> & {
  /** The icon, e.g. `<XIcon />` from @ivn/foundations/icons. Always hidden from assistive technology. */
  icon: ReactNode;
  /** The accessible name (`aria-label`), for example "Close dialog". Required and not empty. */
  label: string;
  /** `ghost` (default) or `outline`. An icon button is never the main action, so never `solid`. */
  variant?: 'outline' | 'ghost';
  tone?: ButtonTone;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  type?: ButtonType;
  children?: never;
  ref?: Ref<HTMLButtonElement>;
};

/** Props to data-* attributes. Defaults render none; a solid button never writes a tone. */
function lookAttrs(variant: ButtonVariant | undefined, tone: ButtonTone | undefined, size: ButtonSize | undefined) {
  const solid = variant === 'solid';
  return {
    'data-variant': variant === 'solid' || variant === 'ghost' ? variant : undefined,
    'data-tone': !solid && (tone === 'primary' || tone === 'danger') ? tone : undefined,
    'data-size': size === 'md' || size === 'sm' ? size : undefined,
  };
}

const icon = (node: ReactNode) =>
  node == null || node === false ? null : (
    <span className="ivn-button-icon" aria-hidden="true">
      {node}
    </span>
  );

const spinner = <span className="ivn-button-spinner" aria-hidden="true" />;

/** Loading: aria-disabled, data-loading, and a click that does nothing (stops the submit as well). */
function loadingAttrs(busy: boolean) {
  if (!busy) return {};
  return {
    'aria-disabled': true as const,
    'data-loading': '',
    onClick: (event: MouseEvent<HTMLButtonElement>) => event.preventDefault(),
  };
}

/** A button runs an action on this page (submit, save, open a dialog). To go to another page use ButtonLink. */
export function Button({
  variant,
  tone,
  size,
  iconStart,
  iconEnd,
  fullWidth = false,
  loading = false,
  disabled = false,
  type = 'button',
  className,
  onClick,
  children,
  ...rest
}: ButtonProps) {
  const busy = loading && !disabled;
  return (
    <button
      {...rest}
      type={type}
      className={cx('ivn-button', 'ivn-focus-ripple', className)}
      {...lookAttrs(variant, tone, size)}
      data-width={fullWidth ? 'full' : undefined}
      disabled={disabled || undefined}
      onClick={onClick}
      {...loadingAttrs(busy)}
    >
      {busy ? spinner : icon(iconStart)}
      <span className="ivn-button-label">{children}</span>
      {icon(iconEnd)}
    </button>
  );
}

/** A link that looks like a button: the main call to action that goes to another page. */
export function ButtonLink({
  variant,
  tone,
  size,
  iconStart,
  iconEnd,
  fullWidth = false,
  as: Tag = 'a',
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Tag
      {...rest}
      className={cx('ivn-button', 'ivn-focus-ripple', className)}
      {...lookAttrs(variant, tone, size)}
      data-width={fullWidth ? 'full' : undefined}
    >
      {icon(iconStart)}
      <span className="ivn-button-label">{children}</span>
      {icon(iconEnd)}
    </Tag>
  );
}

function warnEmptyLabel() {
  // An icon button without a name is a mistake.
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production') return;
  console.warn('[@ivn/foundations] <IconButton label=""> has no accessible name. Give it a label.');
}

/** A square button with only an icon, for common repeated actions (close, add, copy). */
export function IconButton({
  icon: iconNode,
  label,
  variant = 'ghost',
  tone,
  size,
  loading = false,
  disabled = false,
  type = 'button',
  className,
  onClick,
  ...rest
}: IconButtonProps) {
  if (!label.trim()) warnEmptyLabel();
  const busy = loading && !disabled;
  return (
    <button
      {...rest}
      type={type}
      className={cx('ivn-button', 'ivn-focus-ripple', className)}
      {...lookAttrs(variant === 'outline' ? 'outline' : 'ghost', tone, size)}
      data-icon-only=""
      aria-label={label}
      disabled={disabled || undefined}
      onClick={onClick}
      {...loadingAttrs(busy)}
    >
      {busy ? spinner : icon(iconNode)}
    </button>
  );
}
