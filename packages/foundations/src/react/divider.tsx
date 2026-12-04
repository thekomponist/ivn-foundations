// React layer of the divider. The markup is the same as plain HTML with
// divider.css:
//   line, horizontal  <hr class="ivn-divider" [data-tone="ornament"] [aria-hidden="true"]>
//   line, vertical    <span class="ivn-divider" data-orientation="vertical" [data-tone] aria-hidden="true">
//   star              <div class="ivn-divider" data-variant="star" role="separator"|aria-hidden="true">
//                       <span class="ivn-divider-star"></span></div>
// A thematic break keeps its separator role (implicit on <hr>, explicit on the star); `decorative` hides it from
// assistive technology instead (aria-hidden, no role). Never focusable. No hooks and no 'use client': it renders in
// a server component.

import type { HTMLAttributes, Ref } from 'react';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** `neutral` (default): `--color-border`, decorative. `ornament`: `--color-ornament`, 3:1 on every surface. */
export type DividerTone = 'neutral' | 'ornament';

export type DividerVariant = 'line' | 'star';

export type DividerOrientation = 'horizontal' | 'vertical';

// The divider sets its own role and aria-hidden, and has no content.
type DividerOwnAttrs = 'role' | 'aria-hidden' | 'children' | 'tabIndex' | 'dangerouslySetInnerHTML';

type DividerBase<E extends HTMLElement> = Omit<HTMLAttributes<E>, DividerOwnAttrs> & {
  /** Class names, joined after `ivn-divider` (layout only: no margin, the container gives the space). */
  className?: string;
  role?: never;
  'aria-hidden'?: never;
  children?: never;
  tabIndex?: never;
};

/** A horizontal line: `<hr>`. A thematic break (role separator) unless `decorative`. */
export type DividerLineProps = DividerBase<HTMLHRElement> & {
  variant?: 'line';
  /** Default `'neutral'`. Use `'ornament'` when the line is the only thing that separates two groups. */
  tone?: DividerTone;
  orientation?: 'horizontal';
  /** `true`: `aria-hidden="true"`, no separator role (the line only underlines structure already there). */
  decorative?: boolean;
  ref?: Ref<HTMLHRElement>;
};

/** A vertical line between inline items: `<span>`, always decorative (`aria-hidden="true"`). */
export type DividerVerticalProps = DividerBase<HTMLSpanElement> & {
  variant?: 'line';
  tone?: DividerTone;
  orientation: 'vertical';
  /** Always `true` for a vertical line; `false` is ignored. */
  decorative?: boolean;
  ref?: Ref<HTMLSpanElement>;
};

/** The star ornament (arm, star, arm): `<div>` with one `<span>`. Always horizontal, always tone ornament. */
export type DividerStarProps = DividerBase<HTMLDivElement> & {
  variant: 'star';
  tone?: never;
  orientation?: never;
  /** `true`: `aria-hidden="true"`, no role. Default `false`: `role="separator"`. */
  decorative?: boolean;
  ref?: Ref<HTMLDivElement>;
};

export type DividerProps = DividerLineProps | DividerVerticalProps | DividerStarProps;

/** A hairline divider: a line (horizontal or vertical) or the star ornament. At most one star per view. */
export function Divider(props: DividerProps) {
  const { variant = 'line', tone, orientation, decorative = false, className, ...rest } = props;
  // Strip the props TypeScript forbids but plain JavaScript could still pass.
  const {
    role: _role,
    'aria-hidden': _hidden,
    children: _children,
    tabIndex: _tab,
    ...attrs
  } = rest as typeof rest & Record<string, unknown>;
  void _role;
  void _hidden;
  void _children;
  void _tab;
  const cls = cx('ivn-divider', className);

  if (variant === 'star') {
    return (
      <div
        {...(attrs as HTMLAttributes<HTMLDivElement>)}
        ref={props.ref as Ref<HTMLDivElement>}
        className={cls}
        data-variant="star"
        role={decorative ? undefined : 'separator'}
        aria-hidden={decorative ? true : undefined}
      >
        <span className="ivn-divider-star" />
      </div>
    );
  }
  const dataTone = tone === 'ornament' ? 'ornament' : undefined;
  if (orientation === 'vertical') {
    return (
      <span
        {...(attrs as HTMLAttributes<HTMLSpanElement>)}
        ref={props.ref as Ref<HTMLSpanElement>}
        className={cls}
        data-orientation="vertical"
        data-tone={dataTone}
        aria-hidden
      />
    );
  }
  return (
    <hr
      {...(attrs as HTMLAttributes<HTMLHRElement>)}
      ref={props.ref as Ref<HTMLHRElement>}
      className={cls}
      data-tone={dataTone}
      aria-hidden={decorative ? true : undefined}
    />
  );
}
