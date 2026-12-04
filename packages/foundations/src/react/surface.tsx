// React layer of the surface. The markup is the
// same as plain HTML with surface.css: <as class="ivn-surface" data-surface?> and, for a clickable card,
// <a class="ivn-surface-link ivn-focus-ripple" href>title<span class="ivn-surface-link-area" aria-hidden></a>.
// The variant IS the surface (data-surface, painted by theme.css): no second colour mechanism.
// No hooks, so these work in Next.js server components. Every component forwards `ref` (React 19 prop),
// `className` (merged) and other HTML attributes.

import type { AnchorHTMLAttributes, ElementType, HTMLAttributes, ReactNode, Ref } from 'react';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

// The element is one of a fixed list (typed in the props); as ElementType it takes any HTMLElement ref.
const el = (tag: keyof HTMLElementTagNameMap): ElementType => tag;

/** Element to render. `article` for a standalone item with a heading, `li` inside `<Stack as="ul">`. */
export type SurfaceElement = 'div' | 'article' | 'section' | 'aside' | 'li';
/** How much ink: `card` (default, inverts the ink), `plate` (calm group), `outline` (a line only, parent ink). */
export type SurfaceVariant = 'card' | 'plate' | 'outline';
/** `default` 24 / 32px (below / from 960px), `compact` 16 / 24px, `none` 0. */
export type SurfacePadding = 'default' | 'compact' | 'none';

/**
 * Variant and theme together. `theme` only on `card` and `plate`: an outline opens no surface, so another
 * theme would have no background of its own.
 */
type SurfaceLook =
  | {
      variant?: 'card' | 'plate';
      /** A fixed theme for this box (`data-theme` on the same element). Never on a clickable card. */
      theme?: 'night' | 'marble';
    }
  | { variant: 'outline'; theme?: never };

export type SurfaceProps = Omit<HTMLAttributes<HTMLElement>, 'color'> &
  SurfaceLook & {
    /** Element to render. Default `div`. A `section` needs a name (`aria-labelledby`). */
    as?: SurfaceElement;
    /** Default `default` (no attribute). */
    padding?: SurfacePadding;
    ref?: Ref<HTMLElement>;
  };

/**
 * An inked box: a 1px line, 4px corners and its own padding, and the ink of everything inside. Lay out the
 * content with a Stack inside. For a card that is clickable as a whole, put one SurfaceLink in its heading.
 */
export function Surface({ as = 'div', variant = 'card', padding, theme, className, ...rest }: SurfaceProps) {
  const Tag = el(as);
  return (
    <Tag
      className={cx('ivn-surface', className)}
      // The default card still writes data-surface="card": the attribute is the surface itself.
      data-surface={variant === 'outline' ? undefined : variant}
      data-padding={padding === 'compact' || padding === 'none' ? padding : undefined}
      data-theme={variant === 'outline' ? undefined : theme}
      {...rest}
    />
  );
}

type NativeAnchor = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'color' | 'children'>;

export type SurfaceLinkProps = NativeAnchor & {
  href: string;
  /** The title text: the whole accessible name of the link, so it must make sense on its own. */
  children: ReactNode;
  /**
   * A router link component to render instead of `<a>` (for example `next/link`). It receives the same
   * class and props, and must render an `<a href>`.
   */
  as?: ElementType;
  ref?: Ref<HTMLAnchorElement>;
};

/**
 * The one link of a clickable card, placed in the card heading. An empty hidden span stretches its click
 * area over the whole card; the focus ring and ripple go around the card in the colour of the parent surface.
 * Only one per card, and no other link, button or input in that card.
 */
export function SurfaceLink({ as: Tag = 'a', className, children, ...rest }: SurfaceLinkProps) {
  return (
    <Tag {...rest} className={cx('ivn-surface-link', 'ivn-focus-ripple', className)}>
      {children}
      <span className="ivn-surface-link-area" aria-hidden="true" />
    </Tag>
  );
}
