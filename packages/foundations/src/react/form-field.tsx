// React layer of the form field. The markup is the same as
// plain HTML with form-field.css: .ivn-field > label, help, error, .ivn-field-control.ivn-focus-ripple-within >
// .ivn-field-input for TextField, TextAreaField and SelectField; .ivn-check > label.ivn-check-row > box + text,
// then help and error, for CheckboxField. States come from native attributes and ARIA, not from classes.
// The only hook is useId(), which React also runs in server components (react.react-server exports it), so
// these work in Next.js server components without 'use client'. No internal state: controlled or uncontrolled
// follows the native props (value / defaultValue, checked / defaultChecked). An onChange handler belongs in a
// client component, as with any native element. Validation is not done here: the component only shows the
// `error` it is given. Icons: chevron-down, check, circle-alert, always hidden from assistive technology.

import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { CheckIcon, ChevronDownIcon, CircleAlertIcon } from '../icons/icons.generated';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** `responsive` (default): follows the type context (editorial md 48px, product sm 40px). `md`/`sm` lock it. */
export type FieldSize = 'responsive' | 'md' | 'sm';

/** Props every field shares. */
export interface FieldBaseProps {
  /** The visible label (sentence case, no colon at the end). Required: a field always has a name. */
  label: ReactNode;
  /** Help text under the label: format or purpose, one or two sentences. Linked with aria-describedby. */
  help?: ReactNode;
  /**
   * An error message that says how to fix it. When present (not undefined, null, false or ''): shown with a
   * circle-alert icon between help and control, linked with aria-describedby, and the control gets
   * `aria-invalid="true"`. There is no `invalid` flag without a message.
   */
  error?: ReactNode;
  /** Native `required` plus a text marker in the label. */
  required?: boolean;
  /** Marker text, default `'required'` (for example `'wajib'`). `''` shows no marker; the field stays required. */
  requiredText?: string;
  /** Hides the label visually (`.ivn-visually-hidden`), it stays the accessible name. Only for a search box. */
  hideLabel?: boolean;
  /** Default `'responsive'` (no `data-size`). Replaces the native `size` attribute, which is not used. */
  size?: FieldSize;
  /** Default from `useId()`. The help and error ids are `{id}-help` and `{id}-error`. */
  id?: string;
  /** Class names for the root (`.ivn-field` / `.ivn-check`), for layout only. */
  className?: string;
  /** Set by `error` only: an invalid field always has a message. */
  'aria-invalid'?: never;
}

/** Attributes the field sets itself: never passed through to the control. */
type Owned = 'id' | 'className' | 'size' | 'required' | 'children' | 'aria-invalid';

/** Input types for a single-line text field. Checkbox has its own component; radio, file and date are not fields. */
type TextFieldType = 'text' | 'email' | 'url' | 'tel' | 'password' | 'search' | 'number';

export type TextFieldProps = FieldBaseProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, Owned | 'type'> & {
    /** Default `'text'`. Use the right type and `autoComplete` so phone keyboards and autofill help. */
    type?: TextFieldType;
    ref?: Ref<HTMLInputElement>;
  };

export type TextAreaFieldProps = FieldBaseProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, Owned> & {
    /** Visible lines, default 4 (at least twice the control height). */
    rows?: number;
    ref?: Ref<HTMLTextAreaElement>;
  };

export type SelectFieldProps = FieldBaseProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, Owned | 'multiple'> & {
    /** The `<option>` and `<optgroup>` elements. */
    children: ReactNode;
    /** A first `<option value="">` with this text, for example "Choose one". None by default. */
    placeholder?: string;
    /** One choice only: for several, use a column of CheckboxField. */
    multiple?: never;
    /** A select has no read-only state. */
    readOnly?: never;
    ref?: Ref<HTMLSelectElement>;
  };

export type CheckboxFieldProps = Omit<FieldBaseProps, 'hideLabel'> &
  Omit<InputHTMLAttributes<HTMLInputElement>, Owned | 'type' | 'readOnly' | 'placeholder'> & {
    /** A checkbox label is always visible (it is the text of the item). */
    hideLabel?: never;
    type?: never;
    /** A checkbox has no read-only state. */
    readOnly?: never;
    placeholder?: never;
    ref?: Ref<HTMLInputElement>;
  };

const present = (node: ReactNode) => node !== undefined && node !== null && node !== false && node !== '';

/** Ids, aria-describedby (help, error, then the user's own) and aria-invalid for one field. */
function useField(own: string | undefined, help: ReactNode, error: ReactNode, describedBy: string | undefined) {
  const auto = useId();
  const id = own ?? auto;
  const hasHelp = present(help);
  const hasError = present(error);
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const ids = [hasHelp && helpId, hasError && errorId, describedBy].filter(Boolean).join(' ');
  return {
    id,
    control: {
      id,
      'aria-describedby': ids || undefined,
      'aria-invalid': hasError ? ('true' as const) : undefined,
    },
    messages: (
      <>
        {hasHelp ? (
          <p className="ivn-field-help" id={helpId}>
            {help}
          </p>
        ) : null}
        {hasError ? (
          <p className="ivn-field-error" id={errorId}>
            <CircleAlertIcon />
            <span>{error}</span>
          </p>
        ) : null}
      </>
    ),
  };
}

const sizeAttr = (size: FieldSize | undefined) => (size === 'md' || size === 'sm' ? size : undefined);

function marker(required: boolean | undefined, text: string) {
  return required && text !== '' ? (
    <span className="ivn-field-marker" aria-hidden="true">
      {text}
    </span>
  ) : null;
}

/** The shared shell of the three text-like fields: label, help, error, then the control in its ring wrapper. */
function Field({
  id,
  label,
  required,
  requiredText,
  hideLabel,
  size,
  className,
  messages,
  children,
}: {
  id: string;
  label: ReactNode;
  required: boolean | undefined;
  requiredText: string;
  hideLabel: boolean | undefined;
  size: FieldSize | undefined;
  className: string | undefined;
  messages: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={cx('ivn-field', className)} data-size={sizeAttr(size)}>
      <label className={cx('ivn-field-label', hideLabel && 'ivn-visually-hidden')} htmlFor={id}>
        {label}
        {marker(required, requiredText)}
      </label>
      {messages}
      <div className="ivn-field-control ivn-focus-ripple-within">{children}</div>
    </div>
  );
}

/** A single-line text input with a visible label, optional help and error. */
export function TextField({
  label,
  help,
  error,
  required,
  requiredText = 'required',
  hideLabel,
  size,
  id: ownId,
  className,
  type = 'text',
  'aria-describedby': describedBy,
  ...rest
}: TextFieldProps) {
  const f = useField(ownId, help, error, describedBy);
  return (
    <Field
      id={f.id}
      label={label}
      required={required}
      requiredText={requiredText}
      hideLabel={hideLabel}
      size={size}
      className={className}
      messages={f.messages}
    >
      <input {...rest} {...f.control} className="ivn-field-input" type={type} required={required || undefined} />
    </Field>
  );
}

/** A multi-line text field (notes, descriptions). */
export function TextAreaField({
  label,
  help,
  error,
  required,
  requiredText = 'required',
  hideLabel,
  size,
  id: ownId,
  className,
  rows = 4,
  'aria-describedby': describedBy,
  ...rest
}: TextAreaFieldProps) {
  const f = useField(ownId, help, error, describedBy);
  return (
    <Field
      id={f.id}
      label={label}
      required={required}
      requiredText={requiredText}
      hideLabel={hideLabel}
      size={size}
      className={className}
      messages={f.messages}
    >
      <textarea {...rest} {...f.control} className="ivn-field-input" rows={rows} required={required || undefined} />
    </Field>
  );
}

/** A native select: one choice from a fixed list of about 4 to 15 options. */
export function SelectField({
  label,
  help,
  error,
  required,
  requiredText = 'required',
  hideLabel,
  size,
  id: ownId,
  className,
  placeholder,
  children,
  'aria-describedby': describedBy,
  ...rest
}: SelectFieldProps) {
  const f = useField(ownId, help, error, describedBy);
  return (
    <Field
      id={f.id}
      label={label}
      required={required}
      requiredText={requiredText}
      hideLabel={hideLabel}
      size={size}
      className={className}
      messages={f.messages}
    >
      <select {...rest} {...f.control} className="ivn-field-input" required={required || undefined}>
        {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
        {children}
      </select>
      <ChevronDownIcon className="ivn-field-chevron" />
    </Field>
  );
}

/** One yes/no statement or one checklist item. Stack several with `Stack`. */
export function CheckboxField({
  label,
  help,
  error,
  required,
  requiredText = 'required',
  size,
  id: ownId,
  className,
  'aria-describedby': describedBy,
  ...rest
}: CheckboxFieldProps) {
  const f = useField(ownId, help, error, describedBy);
  return (
    <div className={cx('ivn-check', className)} data-size={sizeAttr(size)}>
      <label className="ivn-check-row ivn-focus-ripple-within" htmlFor={f.id}>
        <span className="ivn-check-box">
          <input
            {...rest}
            {...f.control}
            className="ivn-check-input"
            type="checkbox"
            required={required || undefined}
          />
          <CheckIcon className="ivn-check-mark" />
        </span>
        <span className="ivn-check-label">
          {label}
          {marker(required, requiredText)}
        </span>
      </label>
      {f.messages}
    </div>
  );
}
