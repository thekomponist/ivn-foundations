// Icons: the one render function behind every generated icon component.
// No 'use client', no hooks, no context: a plain <svg>, so icons render in server components and add no
// client JavaScript. The SVG attributes are the same as the plain HTML files in @ivn/foundations/icons/svg/.
// stroke-width="2" stays as a fallback; icon.css sets the real width from the tokens (--stroke-icon-*).

import { createElement, type ReactElement, type Ref, type SVGProps } from 'react';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** `'1em'` (default) follows the text next to it; 16, 20 and 24 are fixed (`data-size`). */
export type IconSize = '1em' | 16 | 20 | 24;

/** Colour comes from the parent (`currentColor`), stroke width from the tokens: neither is a prop. */
type NotAllowed =
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'fill'
  | 'stroke'
  | 'strokeWidth'
  | 'color'
  | 'width'
  | 'height'
  | 'viewBox'
  | 'ref';

export type IconProps = Omit<SVGProps<SVGSVGElement>, NotAllowed> & {
  /** `'1em'` (default, no `data-size`): next to text. 16: dense lists. 20 and 24: IconButton sizes. */
  size?: IconSize;
  /**
   * Only for an icon that carries meaning on its own (rare): `role="img"` and `aria-label`. Without it the
   * icon is decorative (`aria-hidden="true"`). Inside Button or IconButton give no label: the button has it.
   */
  label?: string;
  ref?: Ref<SVGSVGElement>;
};

/** One shape of a Lucide icon: [tag, attributes]. */
export type IconNode = readonly (readonly [string, Readonly<Record<string, string>>])[];

const SIZES = new Set<unknown>([16, 20, 24]);

function warnEmptyLabel(name: string) {
  // An empty label is a mistake: a meaningful icon without a name.
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production') return;
  console.warn(
    `[@ivn/foundations] <${name} label=""> has no accessible name. Give it a label, or drop label to make it decorative.`,
  );
}

/** Builds one icon component. Used only by the generated icons.generated.ts. */
export function createIcon(name: string, node: IconNode) {
  function Icon({ size = '1em', label, className, ...rest }: IconProps): ReactElement {
    if (label !== undefined && !label.trim()) warnEmptyLabel(name);
    const named = label !== undefined && label.trim() !== '';
    return createElement(
      'svg',
      {
        ...rest,
        className: cx('ivn-icon', className),
        'data-size': SIZES.has(size) ? String(size) : undefined,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        ...(named ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true, focusable: 'false' }),
      },
      node.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs })),
    );
  }
  Icon.displayName = name;
  return Icon;
}
