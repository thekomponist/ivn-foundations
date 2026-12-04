// React layer of the type primitives. The markup is the
// same as plain HTML with typography.css: one class per primitive plus data-* attributes. No hooks, so
// these work in Next.js server components. Every component forwards `ref` (React 19 prop) and other
// HTML attributes. `className` is for layout only: colour, size and font live in the primitive.

import type { AnchorHTMLAttributes, ElementType, HTMLAttributes, LabelHTMLAttributes, ReactNode, Ref } from 'react';

/** HTML attributes without the legacy `color` attribute (tone is the only colour choice). */
type Attrs<E extends HTMLElement> = Omit<HTMLAttributes<E>, 'color'>;

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/* Heading ---------------------------------------------------------------------------------------- */

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = 'display' | 1 | 2 | 3 | 4;

export interface HeadingProps extends Attrs<HTMLHeadingElement> {
  /** The document level: h1 to h6 (meaning and outline). One h1 per page; do not skip levels. */
  level: HeadingLevel;
  /** The look, when it differs from the level. Without it the size follows the element (h5, h6 -> 4). */
  size?: HeadingSize;
  ref?: Ref<HTMLHeadingElement>;
}

/** A heading in Cinzel. The element (`level`) is the meaning, `size` is the look. */
export function Heading({ level, size, className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag className={cx('ivn-heading', className)} data-size={size === undefined ? undefined : String(size)} {...rest} />
  );
}

/* Text ------------------------------------------------------------------------------------------- */

export type TextElement = 'p' | 'span' | 'div' | 'li' | 'dd' | 'figcaption' | 'small';
export type TextSize = 'body' | 'lede' | 'caption';
export type TextTone = 'default' | 'muted' | 'subtle';
/** `true` or `1`: one line with an ellipsis. `2` or `3`: that many lines. */
export type Truncate = true | 1 | 2 | 3;

export interface TextProps extends Attrs<HTMLElement> {
  /** Element to render. Default `p`. */
  as?: TextElement;
  /** Default `body`. */
  size?: TextSize;
  /** Default `default` (caption defaults to `muted`). */
  tone?: TextTone;
  /** `tabular`: mono figures of equal width, for columns and counters. Only on elements that hold numbers. */
  numeric?: 'tabular';
  /** Cut to one or more lines. UI text only, never prose, headings, form labels, errors or links inside. */
  truncate?: Truncate;
  /** `auto` (default): the reading measure of the type context. `none`: no maximum width. */
  measure?: 'auto' | 'none';
  ref?: Ref<HTMLElement>;
}

const truncateAttr = (t: Truncate | undefined) => (t === undefined ? undefined : t === true ? '' : String(t));

/** Running text in AR One Sans: paragraphs, lede, caption and plain UI text. */
export function Text({ as: Tag = 'p', size, tone, numeric, truncate, measure, className, ...rest }: TextProps) {
  return (
    <Tag
      className={cx('ivn-text', className)}
      data-size={size}
      data-tone={tone}
      data-numeric={numeric}
      data-truncate={truncateAttr(truncate)}
      data-measure={measure === 'none' ? 'none' : undefined}
      {...(rest as Attrs<HTMLElement>)}
    />
  );
}

/* Label ------------------------------------------------------------------------------------------ */

export type LabelElement = 'span' | 'label' | 'p' | 'dt' | 'legend';
export type LabelTone = 'default' | 'muted';

export interface LabelProps extends Omit<LabelHTMLAttributes<HTMLElement>, 'color'> {
  /** Element to render. Default `span`. Use `label` (with `htmlFor`) for a form control. */
  as?: LabelElement;
  /** Default `default`. */
  tone?: LabelTone;
  numeric?: 'tabular';
  truncate?: Truncate;
  ref?: Ref<HTMLElement>;
}

/** Form labels, metadata and kickers above a heading (AR One Sans 500, sentence case). */
export function Label({ as: Tag = 'span', tone, numeric, truncate, className, ...rest }: LabelProps) {
  return (
    <Tag
      className={cx('ivn-label', className)}
      data-tone={tone}
      data-numeric={numeric}
      data-truncate={truncateAttr(truncate)}
      {...(rest as LabelHTMLAttributes<HTMLElement>)}
    />
  );
}

/* Link ------------------------------------------------------------------------------------------- */

export type LinkVariant = 'inline' | 'standalone';

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'color' | 'href'> {
  href: string;
  /** `inline` (default) inside a sentence; `standalone` on its own: focus ripple and a 24px target. */
  variant?: LinkVariant;
  /** Opens in a new tab: adds target, rel and a hidden note for screen readers (`newTabLabel`). */
  external?: boolean;
  /** Hidden text after an external link. Default "(opens in a new tab)"; "(membuka tab baru)" in Indonesian. */
  newTabLabel?: string;
  /** The current page: `aria-current="page"`. */
  current?: boolean;
  /**
   * A router link component to render instead of `<a>` (for example `next/link`). It receives the same
   * class, data attributes and props, and must render an `<a href>`.
   */
  as?: ElementType;
  ref?: Ref<HTMLAnchorElement>;
}

/** A text link. Always underlined; one colour (`primary-ink`) on every surface. */
export function Link({
  variant = 'inline',
  external = false,
  newTabLabel = '(opens in a new tab)',
  current = false,
  as: Tag = 'a',
  className,
  rel,
  target,
  children,
  ...rest
}: LinkProps) {
  const standalone = variant === 'standalone';
  const relValue = external
    ? [...new Set(['noopener', 'noreferrer', ...(rel ? rel.split(/\s+/).filter(Boolean) : [])])].join(' ')
    : rel;
  return (
    <Tag
      className={cx('ivn-link', standalone && 'ivn-focus-ripple', className)}
      data-variant={standalone ? 'standalone' : undefined}
      aria-current={current ? 'page' : undefined}
      target={external ? '_blank' : target}
      rel={relValue}
      {...rest}
    >
      {children}
      {external ? <span className="ivn-visually-hidden"> {newTabLabel}</span> : null}
    </Tag>
  );
}

/* Code ------------------------------------------------------------------------------------------- */

export interface CodeProps extends Attrs<HTMLElement> {
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/** Inline code inside a sentence (0.9em of the text around it). Code blocks are CodeBlock. */
export function Code({ className, ...rest }: CodeProps) {
  return <code className={cx('ivn-code', className)} {...rest} />;
}

/* Prose ------------------------------------------------------------------------------------------ */

export interface ProseProps extends Attrs<HTMLElement> {
  /** Element to render. Default `div`. */
  as?: 'div' | 'article' | 'section';
  ref?: Ref<HTMLElement>;
}

/**
 * A container for plain HTML (MDX, generated markup): styles plain headings, paragraphs, lists, links and
 * inline code inside it, and spaces its children.
 */
export function Prose({ as: Tag = 'div', className, ...rest }: ProseProps) {
  return <Tag className={cx('ivn-prose', className)} {...(rest as Attrs<HTMLElement>)} />;
}
