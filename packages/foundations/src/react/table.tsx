// React layer of the table. The markup is the same as
// plain HTML with table.css: <div class="ivn-table-wrap"> > <div class="ivn-table-scroll" role="region"
// tabindex="0" aria-labelledby> > <table class="ivn-table"> > caption, thead, tbody, tfoot. Cells stay native
// <th>/<td>; data-numeric="tabular", data-align and data-nowrap are written on them directly.
// The only hook is useId() (the caption id), which React also runs in server components, so there is no
// 'use client'. The scroller is always in the Tab order: a keyboard user can scroll a wide table with the arrows.

import { useId } from 'react';
import type { HTMLAttributes, ReactNode, Ref, TableHTMLAttributes } from 'react';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** `md` (editorial) or `sm` (product). Without it the size follows the nearest `data-type-context`. */
export type TableSize = 'sm' | 'md';

/** Attributes the scroller sets itself: its role, its Tab stop and its name. */
type ScrollOwnAttrs = 'role' | 'tabIndex' | 'aria-label' | 'aria-labelledby' | 'children';

type TableScrollBase = Omit<HTMLAttributes<HTMLDivElement>, ScrollOwnAttrs> & {
  /** The table (plain `<table>` or `table.ivn-table`). */
  children?: ReactNode;
  /** Class names for the scroller `.ivn-table-scroll` (the named region). */
  className?: string;
  /** The scroller `.ivn-table-scroll`. */
  ref?: Ref<HTMLDivElement>;
  role?: never;
  tabIndex?: never;
  'aria-label'?: never;
  'aria-labelledby'?: never;
};

export type TableScrollProps = TableScrollBase &
  (
    | {
        /** The region name as text (`aria-label`). */
        label: string;
        labelledBy?: never;
      }
    | {
        /** The id of the element that names the region (`aria-labelledby`): the caption or the nearest heading. */
        labelledBy: string;
        label?: never;
      }
  );

/**
 * The scrolling frame only, for a `<table>` that already exists (for example from Markdown). The scroller is a
 * named region in the Tab order; the frame around it draws the focus ripple.
 */
export function TableScroll({ label, labelledBy, className, children, ref, ...rest }: TableScrollProps) {
  return (
    <div className="ivn-table-wrap">
      <div
        {...rest}
        ref={ref}
        className={cx('ivn-table-scroll', className)}
        role="region"
        tabIndex={0}
        aria-label={labelledBy ? undefined : label}
        aria-labelledby={labelledBy}
      >
        {children}
      </div>
    </div>
  );
}

export type TableProps = Omit<TableHTMLAttributes<HTMLTableElement>, 'children'> & {
  /** Required: the `<caption>`, and the name of the scroller region. */
  caption: ReactNode;
  /** Hides the caption visually (`.ivn-visually-hidden`); it stays in the DOM and names the table. */
  hideCaption?: boolean;
  /** Locks the size (`data-size`). Without it the size follows the nearest `data-type-context`. */
  size?: TableSize;
  /** `thead`, `tbody`, `tfoot`. */
  children: ReactNode;
  /** Class names for the `<table>`. */
  className?: string;
  /** The `<table>`. */
  ref?: Ref<HTMLTableElement>;
};

/** A static data table with hairlines, in a scroller that only it scrolls when wider than its container. */
export function Table({ caption, hideCaption = false, size, className, children, ref, ...rest }: TableProps) {
  const captionId = `${useId()}-caption`;
  return (
    <TableScroll labelledBy={captionId}>
      <table {...rest} ref={ref} className={cx('ivn-table', className)} data-size={size}>
        <caption id={captionId} className={hideCaption ? 'ivn-visually-hidden' : undefined}>
          {caption}
        </caption>
        {children}
      </table>
    </TableScroll>
  );
}
