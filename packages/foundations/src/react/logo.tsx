// React layer of the logo. The markup is the same as plain HTML with logo.css: an inline
// <svg class="ivn-logo"> around the shapes of your own mark. The colour is currentColor from tokens (no fill
// attribute). No hooks, so these work in Next.js server components. The IVN mark itself is a trademark of IVN
// and is not included in this repository (LICENSE).

import type { AnchorHTMLAttributes, ElementType, ReactNode, Ref, SVGAttributes } from 'react';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** `responsive` (default): 32px below 960px, 40px from 960px. `sm` 32, `md` 40, `lg` 64 at every width. */
export type LogoSize = 'responsive' | 'sm' | 'md' | 'lg';
/** `brand` (default): the logo colour of the surface (gold on Night, navy on Marble). `ink`: the text ink. */
export type LogoTone = 'brand' | 'ink';

export interface LogoProps extends Omit<SVGAttributes<SVGSVGElement>, 'children' | 'viewBox' | 'fill' | 'role'> {
  /** The viewBox of your mark. */
  viewBox: string;
  /** The shapes of your mark (`<path>`, `<ellipse>`, ...), with no fill: the colour comes from tokens. */
  children: ReactNode;
  /** Height from the size tokens; the width follows the viewBox. Never below 32px on screen. */
  size?: LogoSize;
  tone?: LogoTone;
  /** Accessible name when the mark stands on its own. Default `'IVN'`. Not used when `decorative`. */
  label?: string;
  /** The name IVN is already written next to the mark: `aria-hidden="true"`, no role and no name. */
  decorative?: boolean;
  ref?: Ref<SVGSVGElement>;
}

/** Shared by Logo and LogoLink: size and tone props to data-* attributes (defaults render none). */
const sizeAttr = (size: LogoSize | undefined) => (size === 'responsive' ? undefined : size);
const toneAttr = (tone: LogoTone | undefined) => (tone === 'ink' ? 'ink' : undefined);

function warnEmptyLabel() {
  // An empty name on a meaningful mark is a mistake: use `decorative` instead.
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production') return;
  console.warn(
    '[@ivn/foundations] <Logo label=""> has no accessible name. Use `decorative` when IVN is written nearby.',
  );
}

/** A logo mark as inline SVG, coloured from tokens per theme and surface. */
export function Logo({
  viewBox,
  children,
  size,
  tone,
  label = 'IVN',
  decorative = false,
  className,
  ...rest
}: LogoProps) {
  if (!decorative && !label.trim()) warnEmptyLabel();
  return (
    <svg
      className={cx('ivn-logo', className)}
      viewBox={viewBox}
      // Fallback when logo.css is not loaded (an inline SVG would be 300 x 150); the CSS always overrides it.
      height="32"
      data-size={sizeAttr(size)}
      data-tone={toneAttr(tone)}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
      {...rest}
    >
      {children}
    </svg>
  );
}

export interface LogoLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href' | 'color'> {
  href: string;
  /** The viewBox of your mark, passed to Logo. */
  viewBox: string;
  /** The shapes of your mark, passed to Logo. */
  children: ReactNode;
  /** Accessible name of the link (the mark inside is hidden). Default `'IVN'`, for example "IVN, home". */
  label?: string;
  /** The current page (the home page): `aria-current="page"`. */
  current?: boolean;
  size?: LogoSize;
  tone?: LogoTone;
  /**
   * A router link component to render instead of `<a>` (for example `next/link`). It receives the same
   * class and props, and must render an `<a href>`.
   */
  as?: ElementType;
  ref?: Ref<HTMLAnchorElement>;
}

/**
 * The mark as a link to the home page. No padding (the mark lines up with the content edge), focus ring and
 * ripple (`ivn-focus-ripple`), no hover change.
 */
export function LogoLink({
  viewBox,
  children,
  label = 'IVN',
  current = false,
  size,
  tone,
  as: Tag = 'a',
  className,
  ...rest
}: LogoLinkProps) {
  return (
    <Tag
      className={cx('ivn-logo-link', 'ivn-focus-ripple', className)}
      aria-label={label}
      aria-current={current ? 'page' : undefined}
      {...rest}
    >
      <Logo viewBox={viewBox} size={size} tone={tone} decorative>
        {children}
      </Logo>
    </Tag>
  );
}
