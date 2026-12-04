// React layer of the layout primitives. The markup is the same as
// plain HTML with layout.css: one class per primitive plus data-* attributes, and the default of every prop
// renders no attribute. No hooks, so these work in Next.js server components. Every component forwards
// `ref` (React 19 prop), `className` (merged) and other HTML attributes.

import { Children, isValidElement } from 'react';
import type { ElementType, FormHTMLAttributes, HTMLAttributes, OlHTMLAttributes, Ref } from 'react';
import type { MotionLevel } from '../motion/types';

/** HTML attributes without the legacy `color` attribute (primitives have no ink of their own). */
type Attrs = Omit<HTMLAttributes<HTMLElement>, 'color'>;

// The element is one of a fixed list (typed in the props); as ElementType it takes any HTMLElement ref.
const el = (tag: keyof HTMLElementTagNameMap): ElementType => tag;

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/* Container -------------------------------------------------------------------------------------- */

export type ContainerElement = 'div' | 'main' | 'header' | 'footer' | 'nav' | 'section' | 'article' | 'aside';

export interface ContainerProps extends Attrs {
  /** Element to render. Default `div`. */
  as?: ContainerElement;
  /** `default`: content at most 1280px wide, centred. `full`: no maximum width (the gutter stays). */
  size?: 'default' | 'full';
  ref?: Ref<HTMLElement>;
}

/** Content width (at most `size.container`, 1280px), centred, with the responsive gutter on both sides. */
export function Container({ as = 'div', size, className, ...rest }: ContainerProps) {
  const Tag = el(as);
  return <Tag className={cx('ivn-container', className)} data-size={size === 'full' ? 'full' : undefined} {...rest} />;
}

/* Section ---------------------------------------------------------------------------------------- */

export type SectionElement = 'section' | 'div' | 'header' | 'footer' | 'aside' | 'article';
export type SectionSpacing = 'default' | 'hero' | 'compact' | 'none';
/** Celestial backdrop (celestial.css): `stars` = drifting star field; `meridian` = stars plus one still
 * meridian line, orbit arc and focus dot (641px and up), for one left-aligned hero per page. */
export type SectionCelestial = 'stars' | 'meridian';

export interface SectionProps extends Attrs {
  /**
   * Element to render. Default `section`: give it `aria-labelledby` (its heading) so it is a named
   * landmark. A section without a heading uses `as="div"`.
   */
  as?: SectionElement;
  /** Vertical padding. `hero`: bottom larger than top. `compact`: block rhythm. `none`: 0. */
  spacing?: SectionSpacing;
  /** A fixed theme for this band (`data-theme`, painted by theme.css). Default: follows the page. */
  theme?: 'night' | 'marble';
  /** `plate`: a band on the theme's plate surface (`data-surface`, painted by theme.css). */
  surface?: 'plate';
  /** Type context for everything inside (`data-type-context`, typography.css). */
  context?: 'editorial' | 'product';
  /**
   * Celestial backdrop behind the content (`data-celestial`, painted by celestial.css). Default: none. Use
   * `meridian` once per page, on a hero with left-aligned content; never on two sections next to each other.
   */
  celestial?: SectionCelestial;
  /**
   * Motion level for the motion inside this section (`data-motion-level`, read by
   * `@ivn/foundations/motion`). Default: follows the page (`calm` unless `<html>` says otherwise).
   */
  motionLevel?: MotionLevel;
  ref?: Ref<HTMLElement>;
}

/** One full-width band of a page: vertical rhythm, and the place to set a theme, surface or type context. */
export function Section({
  as = 'section',
  spacing,
  theme,
  surface,
  context,
  celestial,
  motionLevel,
  className,
  ...rest
}: SectionProps) {
  const Tag = el(as);
  return (
    <Tag
      className={cx('ivn-section', className)}
      data-spacing={spacing === 'default' ? undefined : spacing}
      data-theme={theme}
      data-surface={surface}
      data-type-context={context}
      data-celestial={celestial}
      data-motion-level={motionLevel}
      {...rest}
    />
  );
}

/* Stack ------------------------------------------------------------------------------------------ */

export type StackElement = 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer' | 'nav' | 'ul' | 'ol' | 'form';
/** Fixed steps (0-32px) for tight spacing inside one item, or a responsive rhythm by name. */
export type StackGap = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 'inline' | 'stack' | 'block';
/** Cross axis. `baseline` only for `direction="row"`. */
export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
/** Main axis. */
export type StackJustify = 'start' | 'center' | 'end' | 'between';

/** Stack options shared by every element. */
interface StackOwn {
  /** Default `stack` in a column, `inline` in a row. */
  gap?: StackGap;
  /** Default `start`. */
  justify?: StackJustify;
  /** Rows wrap by default (phones). `false` keeps one line: never for rows of buttons or tags that can grow. */
  wrap?: boolean;
}

/** The HTML attributes and `ref` of one element, without the legacy `color` attribute. */
type StackAttrs<A, E> = Omit<A, 'color' | 'ref'> & StackOwn & { ref?: Ref<E> };

/** Elements whose props are the plain HTML attributes. */
type StackPlainElement = Exclude<StackElement, 'form' | 'ol'>;

/**
 * Form and ol attributes, marked `never` on the other elements: without `as` there is no discriminant, so
 * `<Stack action="/send">` would otherwise slip through the union.
 */
type StackForeignAttrs = {
  [
    K in Exclude<
      keyof FormHTMLAttributes<HTMLFormElement> | keyof OlHTMLAttributes<HTMLOListElement>,
      keyof HTMLAttributes<HTMLElement>
    >
  ]?: never;
};

/**
 * Props follow the element: `form` takes form attributes (`action` as a URL or a React 19 function, `method`,
 * `noValidate`...) and an `HTMLFormElement` ref; `ol` takes `start` and `reversed`.
 */
type StackElementProps =
  | (StackAttrs<HTMLAttributes<HTMLElement>, HTMLElement> &
      StackForeignAttrs & {
        /** Element to render. Default `div`. `ul` and `ol` get `role="list"` (can be overridden). */
        as?: StackPlainElement;
      })
  | (StackAttrs<FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> & { as: 'form' })
  | (StackAttrs<OlHTMLAttributes<HTMLOListElement>, HTMLOListElement> & { as: 'ol' });

type StackDirectionProps =
  | {
      /** Default `column`. */
      direction?: 'column';
      /** Width of the children. Default `stretch` (direct links and buttons keep their own width). */
      align?: Exclude<StackAlign, 'baseline'>;
    }
  | {
      direction: 'row';
      /** Vertical position of the children. Default `center`. */
      align?: StackAlign;
    };

export type StackProps = StackElementProps & StackDirectionProps;

/** Spacing between items in one direction. Children never set their own margin. */
export function Stack({ as = 'div', direction, gap, align, justify, wrap = true, className, ...rest }: StackProps) {
  const Tag = el(as);
  return (
    <Tag
      className={cx('ivn-stack', className)}
      role={as === 'ul' || as === 'ol' ? 'list' : undefined}
      data-direction={direction === 'row' ? 'row' : undefined}
      data-gap={gap === undefined ? undefined : gap === 0 ? 'none' : String(gap)}
      data-align={align}
      data-justify={justify === 'start' ? undefined : justify}
      data-wrap={wrap ? undefined : 'nowrap'}
      {...rest}
    />
  );
}

/* Split ------------------------------------------------------------------------------------------ */

export type SplitElement = 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer';
/** Column widths in twelfths, in source order (the first child is on the left from 960px). */
export type SplitRatio = '4-8' | '6-6' | '8-4';
/** Vertical alignment of the two columns side by side. */
export type SplitAlign = 'start' | 'center' | 'stretch';
/** `start`: the first child sticks from 960px. `end`: the second child. */
export type SplitSticky = 'start' | 'end';

export interface SplitProps extends Attrs {
  /** Element to render. Default `div`. Use `section` only for a named part (`aria-labelledby`). */
  as?: SplitElement;
  /** Default `4-8`. Reading order never changes: pick the ratio, do not move the columns. */
  ratio?: SplitRatio;
  /** Default `start`. */
  align?: SplitAlign;
  /** Keeps one short column in view while the other scrolls (from 960px only). */
  sticky?: SplitSticky;
  ref?: Ref<HTMLElement>;
}

const isDev = () => !(typeof process !== 'undefined' && process.env?.NODE_ENV === 'production');

/**
 * Two columns side by side from 960px (4/8, 6/6 or 8/4), stacked below. Exactly two children, in reading
 * order: there is no way to reorder them visually.
 */
export function Split({ as = 'div', ratio, align, sticky, className, children, ...rest }: SplitProps) {
  if (isDev()) {
    const count = Children.toArray(children).filter(isValidElement).length;
    if (count !== 2) {
      console.warn(
        `[@ivn/foundations] <Split> needs exactly two child elements (got ${count}). A third child wraps to a new row; use Stack for one direction.`,
      );
    }
  }
  const Tag = el(as);
  return (
    <Tag
      className={cx('ivn-split', className)}
      data-ratio={ratio === '4-8' ? undefined : ratio}
      data-align={align === 'start' ? undefined : align}
      data-sticky={sticky}
      {...rest}
    >
      {children}
    </Tag>
  );
}
