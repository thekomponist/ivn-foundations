// Callout status. A status message that stays in the page flow while its state holds: a
// 1px tone line, the tone icon, a title and/or content, at most two actions, and an optional close button. In the
// 'use client' file (re-exported from client.tsx) because the close button holds state; without onDismiss it is
// static markup that also renders on the server. CSS in @ivn/foundations/callout.css.

import { useId, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { flushSync } from 'react-dom';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon, XIcon } from '../icons/icons.generated';
import { IconButton } from './button';

/** The meaning of the callout: one line colour, one icon, and the words of the title. */
export type CalloutTone = 'neutral' | 'success' | 'warn' | 'danger';

export type CalloutProps = Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'role' | 'children'> & {
  /** `neutral` (default), `success`, `warn` or `danger`. Say the state in words too: icon and colour are not read. */
  tone?: CalloutTone;
  /** One sentence that names the state, e.g. "Warning: the data is more than 30 days old." Plain text. */
  title?: string;
  /** The content (paragraphs, a list, links). Not rendered when empty. Title or content is required. */
  children?: ReactNode;
  /** At most two outline or ghost buttons, or links. Never solid, never danger. */
  actions?: ReactNode;
  /** When set, a close button is rendered. Called after the callout is hidden and focus has moved. */
  onDismiss?: () => void;
  /** The close button's accessible name, in the product language. Default "Dismiss message". */
  closeLabel?: string;
  /**
   * No role by default. `status` only for a callout that stays mounted and changes in place after a user action;
   * `alert` only with tone danger, after a failed user action that blocks the next step.
   */
  role?: 'status' | 'alert';
  ref?: Ref<HTMLDivElement>;
};

const ICONS = {
  neutral: InfoIcon,
  success: CircleCheckIcon,
  warn: TriangleAlertIcon,
  danger: CircleAlertIcon,
} as const;

const isDev = () => !(typeof process !== 'undefined' && process.env?.NODE_ENV === 'production');

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

/**
 * Where focus goes when the callout closes: the first focusable element after the
 * callout in DOM order (not inside it, not hidden or inert, with a box), else the last one before it.
 */
function focusTarget(callout: HTMLElement): HTMLElement | null {
  let after: HTMLElement | null = null;
  let before: HTMLElement | null = null;
  for (const el of callout.ownerDocument.querySelectorAll<HTMLElement>(FOCUSABLE)) {
    if (callout.contains(el) || el.closest('[hidden], [inert]') || el.getClientRects().length === 0) continue;
    const pos = callout.compareDocumentPosition(el);
    if (pos & Node.DOCUMENT_POSITION_FOLLOWING) {
      after = el;
      break;
    }
    if (pos & Node.DOCUMENT_POSITION_PRECEDING) before = el;
  }
  return after ?? before;
}

function isEmpty(node: ReactNode): boolean {
  return (
    node === undefined || node === null || node === false || node === '' || (Array.isArray(node) && node.every(isEmpty))
  );
}

/**
 * A status message in the page flow. No surface of its own: it takes the ink and status set of
 * the surface it sits on. The close button hides it at once (no exit motion), moves focus to the next focusable
 * element after it (else the one before) when focus was inside, then calls `onDismiss`. Escape does nothing.
 */
export function Callout({
  tone = 'neutral',
  title,
  children,
  actions,
  onDismiss,
  closeLabel = 'Dismiss message',
  role,
  className,
  ref,
  ...rest
}: CalloutProps) {
  const titleId = useId();
  const [dismissed, setDismissed] = useState(false);
  const hasTitle = typeof title === 'string' && title.trim() !== '';
  const hasContent = !isEmpty(children);
  if (isDev()) {
    if (!hasTitle && !hasContent)
      console.warn('[@ivn/foundations] <Callout> has no title and no content. Give it at least one of them.');
    if (role === 'alert' && tone !== 'danger')
      console.warn(
        `[@ivn/foundations] <Callout role="alert" tone="${tone}">: role="alert" is only for tone="danger", after a failed user action.`,
      );
  }
  if (dismissed) return null;
  const Icon = ICONS[tone] ?? InfoIcon;

  const dismiss = (button: HTMLElement) => {
    const callout = button.closest<HTMLElement>('.ivn-callout');
    const doc = button.ownerDocument;
    const hadFocus = !!callout && callout.contains(doc.activeElement);
    const target = callout ? focusTarget(callout) : null;
    flushSync(() => setDismissed(true));
    if (hadFocus && target) target.focus();
    onDismiss?.();
  };

  return (
    <div
      {...rest}
      ref={ref}
      className={className ? `ivn-callout ${className}` : 'ivn-callout'}
      data-tone={tone === 'neutral' ? undefined : tone}
      role={role}
    >
      <span className="ivn-callout-icon" aria-hidden="true">
        <Icon />
      </span>
      <div className="ivn-callout-body">
        {hasTitle ? (
          <p className="ivn-callout-title" id={titleId}>
            {title}
          </p>
        ) : null}
        {hasContent ? <div className="ivn-callout-content">{children}</div> : null}
        {isEmpty(actions) ? null : <div className="ivn-callout-actions">{actions}</div>}
      </div>
      {onDismiss ? (
        <IconButton
          className="ivn-callout-close"
          icon={<XIcon />}
          label={closeLabel}
          aria-describedby={hasTitle ? titleId : undefined}
          onClick={(e) => dismiss(e.currentTarget)}
        />
      ) : null}
    </div>
  );
}
