// React layer of the page frame. The markup is the same as
// plain HTML with page-frame.css: skip link, sticky header (LogoLink, main nav, ThemeSwitch, phone menu
// button with a popover panel), then either the document layout (.ivn-page-body with side nav, main and table of
// contents) or the page layout (main straight after the header, for full-width Sections), and an optional footer.
// The only hook here is useId(), which React also runs in server components, so PageFrame renders in a Next.js
// server component. The interactive parts are client components from ./client ('use client' in the built file):
// ThemeSwitch, PageMenuButton (aria-expanded sync, close on link click / focus out / wide screen) and PageTocList
// (active heading marker). Without JavaScript everything works except the active heading marker (and the theme
// switch). Icons: menu, x, chevron-down, always hidden from assistive technology.

import { useId, type ElementType, type ReactNode } from 'react';
import { ChevronDownIcon, MenuIcon, XIcon } from '../icons/icons.generated';
import { PageMenuButton, PageTocList, ThemeSwitch, type TocItem } from './client';
import { LogoLink } from './logo';
import { Label } from './typography';

export type { TocItem } from './client';

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

/** One navigation link. `current`: `'page'` -> `aria-current="page"` (this page), `'section'` -> `"true"`. */
export interface NavItem {
  href: string;
  label: string;
  current?: 'page' | 'section' | false;
}

/** A group of side nav links with an optional visible label (`.ivn-label`, muted) that names the list. */
export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export interface PageFrameProps {
  /**
   * The logo link to the home page. `viewBox` and `mark` are your logo (the shapes inside the SVG). `label`
   * default `'IVN'`; `current` on the home page itself.
   */
  home: { href: string; viewBox: string; mark: ReactNode; label?: string; current?: boolean };
  /** Main nav in the header from 960px, and in the phone menu below. Up to 5 short links. */
  nav?: NavItem[];
  /** Accessible name of the main nav. Default `'Main'`. */
  navLabel?: string;
  /** Side nav groups: a column from 960px, in the phone menu below. Turns on the document layout. */
  sidenav?: NavGroup[];
  /** Accessible name of the side nav. Default `'Section'` (for example the section name, "Components"). */
  sidenavLabel?: string;
  /** Table of contents (h2 and h3 of this page): a column from 1280px, a `<details>` above the content below. */
  toc?: TocItem[];
  /** Label of the table of contents. Default `'On this page'`. */
  tocLabel?: string;
  /** The Night/Marble switch in the header. Default `true`. */
  themeSwitch?: boolean;
  /** Accessible name of the theme switch group. Default `'Theme'`. */
  themeSwitchLabel?: string;
  /** Extra header actions after the theme switch, before the menu button (outline or ghost, never solid). */
  actions?: ReactNode;
  /** Footer content, inside a Container. No footer when absent. */
  footer?: ReactNode;
  /** Text of the skip link. Default `'Skip to content'`. */
  skipLabel?: string;
  /** Accessible name of the menu button. Default `'Menu'`. */
  menuLabel?: string;
  /** The id of `<main>` (target of the skip link). Default `'main'`. */
  mainId?: string;
  /**
   * A router link component used for the logo and every nav link (for example `next/link`). It must render an
   * `<a href>`; it receives the same class and props. Table of contents links stay plain `<a href="#id">`.
   */
  linkAs?: ElementType;
  /** Class names for `<main>`, for layout only. */
  className?: string;
  /**
   * Full-width band at the top of `<main>`, above the document body (for example a hero `Section`). Use one `h1`
   * in it.
   */
  hero?: ReactNode;
  /** The page content. In the page layout: Sections, each with its own Container. */
  children?: ReactNode;
}

const currentAttr = (current: NavItem['current']) =>
  current === 'page' ? ('page' as const) : current === 'section' ? ('true' as const) : undefined;

function NavLinks({ items, className, as: Tag }: { items: NavItem[]; className: string; as: ElementType }) {
  return items.map((item) => (
    <li key={`${item.href} ${item.label}`}>
      <Tag className={className} href={item.href} aria-current={currentAttr(item.current)}>
        {item.label}
      </Tag>
    </li>
  ));
}

/** Side nav groups. `prefix` keeps the label ids unique between the column and the menu copy. */
function Groups({ groups, prefix, as }: { groups: NavGroup[]; prefix: string; as: ElementType }) {
  return groups.map((group, i) => {
    const labelId = group.label ? `${prefix}-g${i}` : undefined;
    return (
      <div key={i}>
        {group.label ? (
          <Label as="p" tone="muted" className="ivn-navlist__label" id={labelId}>
            {group.label}
          </Label>
        ) : null}
        <ul className="ivn-navlist" role="list" aria-labelledby={labelId}>
          <NavLinks items={group.items} className="ivn-navlist__link" as={as} />
        </ul>
      </div>
    );
  });
}

/**
 * The frame of one IVN web page. Render it once, as the content of `<body>` (with `data-theme` on `<html>`),
 * never inside a themed Section, a card or an element with transform or overflow.
 */
export function PageFrame({
  home,
  nav,
  navLabel = 'Main',
  sidenav,
  sidenavLabel = 'Section',
  toc,
  tocLabel = 'On this page',
  themeSwitch = true,
  themeSwitchLabel = 'Theme',
  actions,
  footer,
  skipLabel = 'Skip to content',
  menuLabel = 'Menu',
  mainId = 'main',
  linkAs = 'a',
  className,
  hero,
  children,
}: PageFrameProps) {
  const uid = useId();
  const menuId = `${uid}-menu`;
  const tocTitleId = `${uid}-toc`;
  const hasNav = Boolean(nav?.length);
  const hasSide = Boolean(sidenav?.length);
  const hasToc = Boolean(toc?.length);
  const documentLayout = hasSide || hasToc;
  const navItems = nav ?? [];
  const groups = sidenav ?? [];
  const tocItems = toc ?? [];
  const hasHero = hero !== undefined && hero !== null && hero !== false;

  const inlineToc = hasToc ? (
    <details className="ivn-page-toc-inline">
      <summary className="ivn-focus-ripple">
        {tocLabel}
        <ChevronDownIcon />
      </summary>
      <PageTocList items={tocItems} />
    </details>
  ) : null;
  const main = (
    <main className={cx('ivn-page-main', className)} id={mainId} tabIndex={-1}>
      {inlineToc}
      {children}
    </main>
  );
  // The document body: side nav, the content column (`content`) and the table of contents column.
  const body = (content: ReactNode) => (
    <div
      className="ivn-container ivn-page-body"
      data-sidenav={hasSide ? '' : undefined}
      data-toc={hasToc ? '' : undefined}
    >
      {hasSide ? (
        <nav className="ivn-page-sidenav" aria-label={sidenavLabel}>
          <div className="ivn-page-sidenav__inner">
            <Groups groups={groups} prefix={`${uid}-s`} as={linkAs} />
          </div>
        </nav>
      ) : null}
      {content}
      {hasToc ? (
        <nav className="ivn-page-toc" aria-labelledby={tocTitleId}>
          <Label as="p" tone="muted" className="ivn-navlist__label" id={tocTitleId}>
            {tocLabel}
          </Label>
          <PageTocList items={tocItems} />
        </nav>
      ) : null}
    </div>
  );
  // With a hero: one <main> holds the hero, then the document body whose content column
  // is a div (the same markup as the R-01 template), or the hero then the children in the page layout.
  const content = hasHero ? (
    <main className={className || undefined} id={mainId} tabIndex={-1}>
      {hero}
      {documentLayout
        ? body(
            <div className="ivn-page-main">
              {inlineToc}
              {children}
            </div>,
          )
        : children}
    </main>
  ) : documentLayout ? (
    body(main)
  ) : (
    main
  );

  return (
    <>
      <a className="ivn-skip-link ivn-focus-ripple" href={`#${mainId}`}>
        {skipLabel}
      </a>
      <header className="ivn-page-header">
        <div className="ivn-container ivn-page-header__inner">
          <div className="ivn-page-header__brand">
            <LogoLink href={home.href} viewBox={home.viewBox} label={home.label} current={home.current} as={linkAs}>
              {home.mark}
            </LogoLink>
          </div>
          {hasNav ? (
            <nav className="ivn-page-nav" aria-label={navLabel}>
              <ul className="ivn-page-nav__list" role="list">
                <NavLinks items={navItems} className="ivn-page-nav__link ivn-focus-ripple" as={linkAs} />
              </ul>
            </nav>
          ) : null}
          <div className="ivn-page-header__actions">
            {themeSwitch ? <ThemeSwitch size="sm" label={themeSwitchLabel} /> : null}
            {actions}
            {hasNav || hasSide ? (
              <PageMenuButton menuId={menuId} label={menuLabel}>
                <span className="ivn-button-icon" data-icon="open" aria-hidden="true">
                  <MenuIcon />
                </span>
                <span className="ivn-button-icon" data-icon="close" aria-hidden="true">
                  <XIcon />
                </span>
              </PageMenuButton>
            ) : null}
          </div>
        </div>
        {hasNav || hasSide ? (
          <div className="ivn-page-menu" id={menuId} popover="auto">
            <div className="ivn-container ivn-page-menu__inner">
              {hasNav ? (
                <nav aria-label={navLabel}>
                  <ul className="ivn-navlist" role="list">
                    <NavLinks items={navItems} className="ivn-navlist__link" as={linkAs} />
                  </ul>
                </nav>
              ) : null}
              {hasSide ? (
                <nav className="ivn-page-menu__group" aria-label={sidenavLabel}>
                  <Groups groups={groups} prefix={`${uid}-m`} as={linkAs} />
                </nav>
              ) : null}
            </div>
          </div>
        ) : null}
      </header>
      {content}
      {footer !== undefined && footer !== null && footer !== false ? (
        <footer className="ivn-page-footer">
          <div className="ivn-container">{footer}</div>
        </footer>
      ) : null}
    </>
  );
}
