// React layer of CodeBlock and Kbd. The markup is
// the same as plain HTML with code-block.css: div.ivn-code-block > div.ivn-code-block-bar (title, copy button,
// status) + pre.ivn-code-block-pre > code[tabindex=0]. The <pre> is the frame and draws the focus ripple; the <code>
// scrolls sideways and takes the solid ring. One colour: `language` is metadata only (data-language on the pre).
// The only hook here is useId() (the title id), which React also runs in server components, so there is no
// 'use client'. The copy button is the small client part CodeBlockCopy (client.tsx), not exported from the entry.

import { Fragment, useId } from 'react';
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { CodeBlockCopy, type CodeBlockCopyLabels } from './client';
import { Label } from './typography';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** `md` (editorial) or `sm` (product). Without it the size follows the nearest `data-type-context`. */
export type CodeBlockSize = 'md' | 'sm';

export type CodeBlockProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> & {
  /** The raw code, shown exactly as given. */
  children: string;
  /** The bar text (file name or context, for example "Terminal"); also describes the copy button. */
  title?: ReactNode;
  /** Metadata only: `data-language` on the `<pre>`. There is no syntax highlighting in v0.1. */
  language?: string;
  /** The copy button (needs JavaScript; hidden without scripting). Default true. */
  copy?: boolean;
  /** Folds long lines instead of scrolling (terminal output); the code then has no Tab stop. Default false. */
  wrap?: boolean;
  /** Locks the size (`data-size`). Without it the size follows the nearest `data-type-context`. */
  size?: CodeBlockSize;
  /** The copy button texts. Defaults: 'Copy', 'Copied', "Couldn't copy". */
  copyLabels?: CodeBlockCopyLabels;
  /** The wrapper `.ivn-code-block`. */
  ref?: Ref<HTMLDivElement>;
};

const hasContent = (node: ReactNode) => node != null && node !== false && node !== '';

/** A block of code or commands, one colour, with an optional copy button. Long lines scroll inside the block. */
export function CodeBlock({
  children,
  title,
  language,
  copy = true,
  wrap = false,
  size,
  copyLabels,
  className,
  ref,
  ...rest
}: CodeBlockProps) {
  const titleId = `${useId()}-title`;
  const titled = hasContent(title);
  return (
    <div
      {...rest}
      ref={ref}
      className={cx('ivn-code-block', className)}
      data-size={size}
      data-wrap={wrap ? '' : undefined}
    >
      {titled || copy ? (
        <div className="ivn-code-block-bar">
          {titled ? (
            <Label tone="muted" className="ivn-code-block-title" id={titleId}>
              {title}
            </Label>
          ) : null}
          {copy ? (
            <CodeBlockCopy
              text={children.replace(/\n+$/, '')}
              labels={copyLabels}
              describedBy={titled ? titleId : undefined}
            />
          ) : null}
        </div>
      ) : null}
      <pre className="ivn-code-block-pre" data-language={language}>
        <code tabIndex={wrap ? undefined : 0}>{children}</code>
      </pre>
    </div>
  );
}

type KbdBase = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  /** The outer `<kbd>`. */
  ref?: Ref<HTMLElement>;
};

export type KbdProps = KbdBase &
  (
    | {
        /** One key, for example "Esc". */
        children: ReactNode;
        keys?: never;
      }
    | {
        /** A combination, for example ['Ctrl', 'K']: nested kbd elements joined by "+". */
        keys: string[];
        children?: never;
      }
  );

/** A keyboard key in a sentence ("press Ctrl+K"). Not for on-screen button names. */
export function Kbd({ keys, children, className, ref, ...rest }: KbdProps) {
  return (
    <kbd {...rest} ref={ref} className={cx('ivn-kbd', className)}>
      {keys
        ? keys.map((key, i) => (
            <Fragment key={i}>
              {i > 0 ? '+' : null}
              <kbd className="ivn-kbd">{key}</kbd>
            </Fragment>
          ))
        : children}
    </kbd>
  );
}
