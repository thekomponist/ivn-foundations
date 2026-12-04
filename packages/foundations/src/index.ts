export { themes, defaultTheme } from './themes';
export type { Theme } from './themes';

// Theme runtime (framework-free, also at @ivn/foundations/theme).
export {
  THEME_STORAGE_KEY,
  THEME_CHANGE_EVENT,
  themeBootScript,
  bootTheme,
  isTheme,
  getTheme,
  getStoredTheme,
  getSystemTheme,
  setTheme,
  subscribeTheme,
  connectThemeSync,
  syncThemeSwitches,
} from './theme/index';
export type { ThemeChangeDetail } from './theme/index';

// React components ('use client' in the built file).
export { ThemeSwitch, useTheme } from './react/client';
export type { ThemeSwitchProps } from './react/client';

// Type primitives (plain components without hooks; CSS in @ivn/foundations/typography.css).
export { Heading, Text, Label, Link, Code, Prose } from './react/typography';
export type {
  HeadingProps,
  HeadingLevel,
  HeadingSize,
  TextProps,
  TextElement,
  TextSize,
  TextTone,
  Truncate,
  LabelProps,
  LabelElement,
  LabelTone,
  LinkProps,
  LinkVariant,
  CodeProps,
  ProseProps,
} from './react/typography';

// Layout primitives (Section celestial; plain components without hooks; CSS in @ivn/foundations/layout.css).
export { Container, Section, Split, Stack } from './react/layout';
export type {
  ContainerProps,
  ContainerElement,
  SectionProps,
  SectionElement,
  SectionSpacing,
  SectionCelestial,
  StackProps,
  StackElement,
  StackGap,
  StackAlign,
  StackJustify,
  SplitProps,
  SplitElement,
  SplitRatio,
  SplitAlign,
  SplitSticky,
} from './react/layout';

// Logo (plain components without hooks; CSS in @ivn/foundations/logo.css). You pass your own mark.
export { Logo, LogoLink } from './react/logo';
export type { LogoProps, LogoSize, LogoTone, LogoLinkProps } from './react/logo';

// Button (plain components without hooks; CSS in @ivn/foundations/button.css). A loading button sets
// a click handler, so it belongs in a client component. Icons: @ivn/foundations/icons.
export { Button, ButtonLink, IconButton } from './react/button';
export type {
  ButtonProps,
  ButtonLinkProps,
  IconButtonProps,
  ButtonVariant,
  ButtonTone,
  ButtonSize,
} from './react/button';

// Surface (plain components without hooks; CSS in @ivn/foundations/surface.css). The variant is the theme
// surface (data-surface): card (default), plate, or outline. A clickable card has one SurfaceLink in its heading.
export { Surface, SurfaceLink } from './react/surface';
export type { SurfaceProps, SurfaceVariant, SurfacePadding, SurfaceElement, SurfaceLinkProps } from './react/surface';

// FormField (CSS in @ivn/foundations/form-field.css). The only hook is useId(), which also runs in server
// components. Label, help, error, then the control; the ring and ripple sit on the control's wrapper
// (.ivn-focus-ripple-within). Icons from @ivn/foundations/icons.
export { TextField, TextAreaField, SelectField, CheckboxField } from './react/form-field';
export type {
  FieldBaseProps,
  FieldSize,
  TextFieldProps,
  TextAreaFieldProps,
  SelectFieldProps,
  CheckboxFieldProps,
} from './react/form-field';

// PageFrame (CSS in @ivn/foundations/page-frame.css). The only hook is useId(), so it renders in a server
// component; the menu button (aria-expanded sync, closing) and the active heading marker of the table of contents
// are small client parts. Skip link, sticky header (logo, main nav, theme switch, popover phone menu), side nav,
// table of contents, main and footer.
export { PageFrame } from './react/page-frame';
export type { PageFrameProps, NavItem, NavGroup, TocItem } from './react/page-frame';
// PageTocList: the table of contents list with the active heading marker, for pages
// that write their own table of contents. In the 'use client' file.
export { PageTocList } from './react/client';
export type { PageTocListProps } from './react/client';

// Disclosure (CSS in @ivn/foundations/disclosure.css). Native <details> / <summary>, no hooks, so it renders
// in a server component. The summary takes the focus ripple; the chevron turns when open.
export { Disclosure } from './react/disclosure';
export type { DisclosureProps, DisclosureSize } from './react/disclosure';

// Tabs (CSS in @ivn/foundations/tabs.css). In the 'use client' file: Tabs, TabList, Tab, TabPanel (ARIA tabs,
// automatic activation, disabled tabs skipped). Tabs take the solid ring only (scrolling list); panels take the
// focus ripple.
export { Tabs, TabList, Tab, TabPanel } from './react/client';
export type { TabsProps, TabListProps, TabProps, TabPanelProps, TabsSize } from './react/client';

// Table (CSS in @ivn/foundations/table.css). The only hook is useId() (the caption id), so it renders in a
// server component. Table = TableScroll + <table class="ivn-table"> + <caption>; TableScroll alone wraps a <table>
// that already exists (Markdown). The scroller is a named region in the Tab order; its ripple is on the frame,
// controls inside take the solid ring only.
export { Table, TableScroll } from './react/table';
export type { TableProps, TableScrollProps, TableSize } from './react/table';

// CodeBlock and Kbd (CSS in @ivn/foundations/code-block.css). The only hook is useId() (the title id), so
// CodeBlock renders in a server component; its copy button is a small client part (Clipboard API, hidden without
// scripting). The <pre> frame draws the focus ripple, the <code> scroller takes the solid ring. One colour, no
// syntax highlighting in v0.1: `language` is metadata.
export { CodeBlock, Kbd } from './react/code-block';
export type { CodeBlockProps, CodeBlockSize, KbdProps } from './react/code-block';
export type { CodeBlockCopyLabels } from './react/client';

// Dialog (CSS in @ivn/foundations/dialog.css). In the 'use client' file: Dialog, DialogTrigger, DialogContent,
// DialogFooter, DialogClose. A native <dialog> opened with showModal() on a plate surface with one ornament line;
// the content is portalled into document.body after mount. Escape closes it, a click on the backdrop does not,
// focus goes back to the trigger; no JavaScript focus trap.
export { Dialog, DialogTrigger, DialogContent, DialogFooter, DialogClose } from './react/client';
export type {
  DialogProps,
  DialogTriggerProps,
  DialogContentProps,
  DialogFooterProps,
  DialogCloseProps,
  DialogSize,
} from './react/client';

// Toast (CSS in @ivn/foundations/toast.css). In the 'use client' file: ToastProvider (renders the toaster, an
// empty aria-live="polite" list, on the first render, also on the server) and useToast() (show, dismiss,
// dismissAll). Plate messages with one tone line; at most 3 shown (2 on phones), 8000ms with pauses on hover,
// focus and hidden tabs; danger and action messages wait to be closed; messages wait while a modal dialog is open.
export { ToastProvider, useToast } from './react/client';
export type { ToastProviderProps, ToastOptions, ToastTone, ToastApi } from './react/client';

// Divider (CSS in @ivn/foundations/divider.css). No hooks, so it renders in a server component. A hairline
// <hr> (tone neutral or ornament), a decorative vertical <span> between inline items, or the star ornament (arm, star,
// arm). `decorative` sets aria-hidden instead of the separator role.
export { Divider } from './react/divider';
export type {
  DividerProps,
  DividerLineProps,
  DividerVerticalProps,
  DividerStarProps,
  DividerTone,
  DividerVariant,
  DividerOrientation,
} from './react/divider';

// Callout (CSS in @ivn/foundations/callout.css). In the 'use client' file (the close button holds state); without
// onDismiss it is static markup that also renders on the server. A status message in the page flow: one tone line
// (neutral, success, warn, danger), the tone icon, title and/or content, at most two actions, an optional close
// button that hides it, moves focus to the next focusable element after it, then calls onDismiss. No surface of
// its own and no role by default.
export { Callout } from './react/client';
export type { CalloutProps, CalloutTone } from './react/client';
