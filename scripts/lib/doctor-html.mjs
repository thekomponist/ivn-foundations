// doctor for plain HTML pages, without a browser. Used by scripts/doctor.mjs.
//
// A page loads the package CSS and scripts either by <link>/<script src> or inlined into a single file.
// Inlined package files are recognised by the file marker at the top of every
// dist file, `/* @ivn/foundations/<file> */`: in a <style>, each marker starts a package file that runs to the next
// marker or to the end of that <style>. Inlined scripts are
// package files when they start with that marker, start with the GSAP licence banner, or equal a dist file
// (`vendor`, for builds from before the marker). Load order is read from both kinds, in document order. The hex
// check only reads the product's own CSS, scripts and markup, never inlined package files.

const MARK = /\/\*\s*@ivn\/foundations\/([\w.-]+\.(?:css|js))\s*\*\//g;
const GSAP_BANNER = /^\/\*!\s*\*\s*(GSAP|ScrollTrigger)\s+\d/;
const GSAP_FILE = { GSAP: 'gsap.min.js', ScrollTrigger: 'ScrollTrigger.min.js' };
const HEX = /(^|[\s'"`:(,=])#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![\w-])/m;

/** Strips a leading file marker, so a dist file and an inlined copy without it compare equal. */
export const withoutMark = (text) => text.trim().replace(/^\/\*\s*@ivn\/foundations\/[\w.-]+\s*\*\/\s*/, '');

/**
 * Splits a page into the package files it loads (sheets, scripts; in document order) and the product's own text.
 * vendor: { [fileName]: content } of package scripts to recognise inlined without a marker (theme.global.js, ...).
 */
export function readPage(html, vendor = {}) {
  const known = Object.entries(vendor).map(([name, text]) => [name, withoutMark(text)]);
  const sheets = [];
  const scripts = [];
  let own = '';
  let last = 0;
  const parts =
    /<!--[\s\S]*?-->|<style\b[^>]*>([\s\S]*?)<\/style\s*>|<script\b([^>]*)>([\s\S]*?)<\/script\s*>|<link\b[^>]*>/gi;
  for (const m of html.matchAll(parts)) {
    own += html.slice(last, m.index);
    last = m.index + m[0].length;
    const [whole, styleBody, scriptAttrs, scriptBody] = m;
    if (whole.startsWith('<!--')) {
      own += whole;
    } else if (styleBody !== undefined) {
      const marks = [...styleBody.matchAll(MARK)].filter((k) => k[1].endsWith('.css'));
      own += whole.slice(0, whole.indexOf('>') + 1) + styleBody.slice(0, marks.length ? marks[0].index : undefined);
      for (const k of marks) sheets.push({ name: k[1], at: m.index, inline: true });
    } else if (scriptAttrs !== undefined) {
      const src = scriptAttrs.match(/\bsrc=["']([^"']+)["']/i)?.[1];
      if (src) {
        scripts.push({ name: src.split(/[?#]/)[0], tag: `<script${scriptAttrs}>`, at: m.index, inline: false });
        own += whole;
        continue;
      }
      const body = scriptBody.trim();
      const name =
        body.match(/^\/\*\s*@ivn\/foundations\/([\w.-]+\.js)\s*\*\//)?.[1] ??
        GSAP_FILE[body.match(GSAP_BANNER)?.[1]] ??
        known.find(([, text]) => text && text === body)?.[0];
      if (name) scripts.push({ name, tag: `<script${scriptAttrs}>`, at: m.index, inline: true });
      else own += whole;
    } else {
      const href = whole.match(/\bhref=["']([^"']+)["']/i)?.[1];
      if (href) sheets.push({ name: href.split(/[?#]/)[0], at: m.index, inline: false, tag: whole });
      own += whole;
    }
  }
  own += html.slice(last);
  return { sheets, scripts, own };
}

/** The doctor results for one page: [{ ok, msg, hint }]. */
export function pageChecks(html, file, vendor = {}) {
  const results = [];
  const report = (ok, msg, hint) => results.push({ ok, msg, hint });
  const { sheets, scripts, own } = readPage(html, vendor);
  const idx = (name) => sheets.findIndex((s) => s.name.endsWith(name));
  const inlineHint = (name) => `or inline it in a <style> that starts with /* @ivn/foundations/${name} */`;
  const tokens = idx('tokens.css');
  const fonts = idx('fonts.css');
  report(
    tokens !== -1,
    `${file}: loads tokens.css (link or inlined)`,
    `add <link rel="stylesheet" href=".../tokens.css">, ${inlineHint('tokens.css')}`,
  );
  report(
    fonts !== -1,
    `${file}: loads fonts.css (link or inlined)`,
    `add <link rel="stylesheet" href=".../fonts.css">, ${inlineHint('fonts.css')}`,
  );
  if (tokens !== -1 && fonts !== -1) report(fonts < tokens, `${file}: fonts.css comes before tokens.css`);
  // theme.css after tokens.css; the theme script first in <head>, blocking.
  const themeCss = idx('theme.css');
  if (themeCss !== -1) {
    report(
      tokens !== -1 && tokens < themeCss,
      `${file}: theme.css is loaded after tokens.css`,
      'theme.css needs tokens.css first',
    );
  }
  // layout.css after tokens.css (and after typography.css when both are linked).
  const layoutCss = idx('layout.css');
  if (layoutCss !== -1) {
    const typo = idx('typography.css');
    report(
      tokens !== -1 && tokens < layoutCss && (typo === -1 || typo < layoutCss),
      `${file}: layout.css is loaded after tokens.css and typography.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css',
    );
  }
  // logo.css after tokens.css and theme.css (and after layout.css when both are linked).
  const logoCss = idx('logo.css');
  if (logoCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < logoCss &&
        (themeCss === -1 || themeCss < logoCss) &&
        (layoutCss === -1 || layoutCss < logoCss),
      `${file}: logo.css is loaded after tokens.css, theme.css and layout.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css',
    );
  }
  // button.css after tokens.css and theme.css (and after logo.css when both are linked).
  const buttonCss = idx('button.css');
  if (buttonCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < buttonCss &&
        (themeCss === -1 || themeCss < buttonCss) &&
        (layoutCss === -1 || layoutCss < buttonCss) &&
        (logoCss === -1 || logoCss < buttonCss),
      `${file}: button.css is loaded after tokens.css, theme.css, layout.css and logo.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css, button.css',
    );
  }
  // surface.css after tokens.css and theme.css (and after button.css when both are linked).
  const surfaceCss = idx('surface.css');
  if (surfaceCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < surfaceCss &&
        (themeCss === -1 || themeCss < surfaceCss) &&
        (layoutCss === -1 || layoutCss < surfaceCss) &&
        (buttonCss === -1 || buttonCss < surfaceCss),
      `${file}: surface.css is loaded after tokens.css, theme.css, layout.css and button.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css, button.css, surface.css',
    );
  }
  // icon.css after tokens.css (its sizes and strokes are tokens) and after button.css
  // (its IconButton rule sits next to the button rules).
  const iconCss = idx('icon.css');
  if (iconCss !== -1) {
    report(
      tokens !== -1 && tokens < iconCss && (buttonCss === -1 || buttonCss < iconCss),
      `${file}: icon.css is loaded after tokens.css and button.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css, button.css, surface.css, icon.css',
    );
  }
  // form-field.css after tokens.css and theme.css (colour roles), and after button.css
  // and icon.css when they are linked (it repeats the --ivn-control-* context block of button.css and sizes the
  // icons inside a field).
  const fieldCss = idx('form-field.css');
  if (fieldCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < fieldCss &&
        (themeCss === -1 || themeCss < fieldCss) &&
        (buttonCss === -1 || buttonCss < fieldCss) &&
        (iconCss === -1 || iconCss < fieldCss),
      `${file}: form-field.css is loaded after tokens.css, theme.css, button.css and icon.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css, button.css, surface.css, icon.css, form-field.css',
    );
  }
  // page-frame.css after tokens.css and theme.css (colour roles and the size.* tokens),
  // and after layout.css, logo.css, button.css and icon.css when they are linked (it places the Container, the
  // logo link, the menu button and the icons in the header).
  const frameCss = idx('page-frame.css');
  if (frameCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < frameCss &&
        (themeCss === -1 || themeCss < frameCss) &&
        (layoutCss === -1 || layoutCss < frameCss) &&
        (logoCss === -1 || logoCss < frameCss) &&
        (buttonCss === -1 || buttonCss < frameCss) &&
        (iconCss === -1 || iconCss < frameCss),
      `${file}: page-frame.css is loaded after tokens.css, theme.css, layout.css, logo.css, button.css and icon.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css, button.css, surface.css, icon.css, form-field.css, page-frame.css',
    );
  }
  // disclosure.css after tokens.css and theme.css (colour roles), and after button.css
  // and icon.css when they are linked (it repeats the --ivn-control-* context block and turns the chevron).
  const disclosureCss = idx('disclosure.css');
  if (disclosureCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < disclosureCss &&
        (themeCss === -1 || themeCss < disclosureCss) &&
        (buttonCss === -1 || buttonCss < disclosureCss) &&
        (iconCss === -1 || iconCss < disclosureCss),
      `${file}: disclosure.css is loaded after tokens.css, theme.css, button.css and icon.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css, button.css, surface.css, icon.css, disclosure.css',
    );
  }
  // tabs.css after tokens.css and theme.css (colour roles), and after button.css when it is
  // linked (it repeats the --ivn-control-* context block).
  const tabsCss = idx('tabs.css');
  if (tabsCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < tabsCss &&
        (themeCss === -1 || themeCss < tabsCss) &&
        (buttonCss === -1 || buttonCss < tabsCss),
      `${file}: tabs.css is loaded after tokens.css, theme.css and button.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css, button.css, surface.css, icon.css, tabs.css',
    );
  }
  // table.css after tokens.css and theme.css (colour roles, the ripple keyframes), and
  // after button.css when it is linked (buttons in cells do not wrap).
  const tableCss = idx('table.css');
  if (tableCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < tableCss &&
        (themeCss === -1 || themeCss < tableCss) &&
        (buttonCss === -1 || buttonCss < tableCss),
      `${file}: table.css is loaded after tokens.css, theme.css and button.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css, button.css, surface.css, icon.css, table.css',
    );
  }
  // code-block.css after tokens.css and theme.css (colour roles, the ripple keyframes),
  // and after typography.css (.ivn-label, .ivn-prose, .ivn-visually-hidden) and button.css (the copy button) when
  // they are linked.
  const typographyCss = idx('typography.css');
  const codeBlockCss = idx('code-block.css');
  if (codeBlockCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < codeBlockCss &&
        (themeCss === -1 || themeCss < codeBlockCss) &&
        (typographyCss === -1 || typographyCss < codeBlockCss) &&
        (buttonCss === -1 || buttonCss < codeBlockCss),
      `${file}: code-block.css is loaded after tokens.css, theme.css, typography.css and button.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css, button.css, surface.css, icon.css, code-block.css',
    );
  }
  // dialog.css after tokens.css and theme.css (colour roles, the plate surface), and after
  // layout.css (the gutter hook), button.css and icon.css (the close button) and form-field.css when they are linked.
  const dialogCss = idx('dialog.css');
  if (dialogCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < dialogCss &&
        (themeCss === -1 || themeCss < dialogCss) &&
        (layoutCss === -1 || layoutCss < dialogCss) &&
        (buttonCss === -1 || buttonCss < dialogCss) &&
        (iconCss === -1 || iconCss < dialogCss) &&
        (fieldCss === -1 || fieldCss < dialogCss),
      `${file}: dialog.css is loaded after tokens.css, theme.css, layout.css, button.css, icon.css and form-field.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css, button.css, surface.css, icon.css, form-field.css, dialog.css',
    );
  }
  // toast.css after tokens.css and theme.css (colour roles, the plate surface, status
  // tokens), typography.css (the product body size), layout.css (the gutter hook), button.css and icon.css (the
  // action, the close button and the tone icon) when they are linked.
  const toastCss = idx('toast.css');
  if (toastCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < toastCss &&
        (themeCss === -1 || themeCss < toastCss) &&
        (typographyCss === -1 || typographyCss < toastCss) &&
        (layoutCss === -1 || layoutCss < toastCss) &&
        (buttonCss === -1 || buttonCss < toastCss) &&
        (iconCss === -1 || iconCss < toastCss),
      `${file}: toast.css is loaded after tokens.css, theme.css, typography.css, layout.css, button.css and icon.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css, button.css, surface.css, icon.css, toast.css',
    );
  }
  // callout.css after tokens.css and theme.css (colour roles, the
  // status set per surface), typography.css (body size and measure), layout.css (the inline gap hook), button.css
  // and icon.css (the actions, the close button and the tone icon) when they are linked.
  const calloutCss = idx('callout.css');
  if (calloutCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < calloutCss &&
        (themeCss === -1 || themeCss < calloutCss) &&
        (typographyCss === -1 || typographyCss < calloutCss) &&
        (layoutCss === -1 || layoutCss < calloutCss) &&
        (buttonCss === -1 || buttonCss < calloutCss) &&
        (iconCss === -1 || iconCss < calloutCss),
      `${file}: callout.css is loaded after tokens.css, theme.css, typography.css, layout.css, button.css and icon.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, logo.css, button.css, surface.css, icon.css, callout.css',
    );
  }
  // celestial.css after tokens.css (colour and motion tokens), theme.css (the plate
  // and card remap of --color-celestial) and layout.css (the section it decorates) when they are linked.
  const celestialCss = idx('celestial.css');
  if (celestialCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < celestialCss &&
        (themeCss === -1 || themeCss < celestialCss) &&
        (layoutCss === -1 || layoutCss < celestialCss),
      `${file}: celestial.css is loaded after tokens.css, theme.css and layout.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, ..., celestial.css',
    );
  }
  // divider.css after tokens.css (border width, ornament sizes), theme.css (the border and
  // ornament colours per surface), typography.css (its Prose spacing rule must win over the Prose flow) and layout.css
  // (it wins over the Stack margin reset) when they are linked.
  const dividerCss = idx('divider.css');
  if (dividerCss !== -1) {
    report(
      tokens !== -1 &&
        tokens < dividerCss &&
        (themeCss === -1 || themeCss < dividerCss) &&
        (typographyCss === -1 || typographyCss < dividerCss) &&
        (layoutCss === -1 || layoutCss < dividerCss),
      `${file}: divider.css is loaded after tokens.css, theme.css, typography.css and layout.css`,
      'load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, ..., divider.css',
    );
  }
  // reveal.css after tokens.css (motion tokens), layout.css and every other linked package
  // component file, so it loads last of the package files.
  const revealCss = idx('reveal.css');
  if (revealCss !== -1) {
    const component = [
      'theme.css',
      'typography.css',
      'layout.css',
      'logo.css',
      'button.css',
      'surface.css',
      'icon.css',
      'form-field.css',
      'page-frame.css',
      'disclosure.css',
      'tabs.css',
      'table.css',
      'code-block.css',
      'dialog.css',
      'toast.css',
      'callout.css',
      'celestial.css',
      'divider.css',
    ];
    const late = component.filter((f) => idx(f) > revealCss);
    report(
      tokens !== -1 && tokens < revealCss && !late.length,
      `${file}: reveal.css is loaded after tokens.css, layout.css and the other component files`,
      `load order: fonts.css, tokens.css, theme.css, typography.css, layout.css, ..., reveal.css last${late.length ? ` (after it: ${late.join(', ')})` : ''}`,
    );
  }
  // motion.css after tokens.css (motion tokens), theme.css (colour
  // roles), button.css and surface.css (it adds the press and lift transitions on top) and celestial.css (the Celestial
  // handoff turns its stars off) when they are linked. motion.global.js after gsap.min.js and ScrollTrigger.min.js,
  // or alone with data-vendor="<folder of vendor/gsap/>" (it loads the library itself only when motion may run); linked, every motion script with defer (keeps the order, runs after the DOM), none
  // async or module; inlined, none module. Only with motion.css.
  const motionCss = idx('motion.css');
  if (motionCss !== -1) {
    const before = ['theme.css', 'button.css', 'surface.css', 'celestial.css'].filter((f) => idx(f) > motionCss);
    report(
      tokens !== -1 && tokens < motionCss && !before.length,
      `${file}: motion.css is loaded after tokens.css, theme.css, button.css, surface.css and celestial.css`,
      `load order: fonts.css, tokens.css, theme.css, ..., celestial.css, ..., motion.css${before.length ? ` (after it: ${before.join(', ')})` : ''}`,
    );
  }
  const sIdx = (name) => scripts.findIndex((t) => t.name.endsWith(name));
  const motionJs = sIdx('motion.global.js');
  if (motionJs !== -1) {
    const gsapJs = sIdx('gsap.min.js');
    const stJs = sIdx('ScrollTrigger.min.js');
    const selfLoad = /data-vendor=["'][^"']+["']/i.test(scripts[motionJs].tag);
    const tags = gsapJs !== -1 && stJs !== -1 && gsapJs < stJs && stJs < motionJs;
    report(
      tags || (selfLoad && gsapJs === -1 && stJs === -1),
      `${file}: motion.global.js comes after vendor/gsap/gsap.min.js and vendor/gsap/ScrollTrigger.min.js`,
      'load order: <script src=".../motion.global.js" data-vendor=".../vendor/gsap/" defer> alone, or <script src=".../vendor/gsap/gsap.min.js" defer>, then ScrollTrigger.min.js, then motion.global.js (all defer)',
    );
    const three = [gsapJs, stJs, motionJs].filter((i) => i !== -1).map((i) => scripts[i]);
    report(
      three.every(
        (t) =>
          !/type=["']module["']/i.test(t.tag) && (t.inline || (/\bdefer\b/i.test(t.tag) && !/\basync\b/i.test(t.tag))),
      ),
      `${file}: the motion scripts use defer, or are inlined (not async or type="module")`,
      'add defer to gsap.min.js, ScrollTrigger.min.js and motion.global.js',
    );
    report(
      motionCss !== -1,
      `${file}: motion.global.js comes with motion.css`,
      'add <link rel="stylesheet" href=".../motion.css">, or inline it',
    );
  }
  const boot = scripts.find((t) => t.name.endsWith('theme.global.js'));
  if (boot) {
    report(
      !(boot.inline ? /type=["']module["']/i : /\b(async|defer)\b|type=["']module["']/i).test(boot.tag),
      `${file}: theme.global.js is blocking`,
      'remove async, defer or type="module"',
    );
    const firstSheet = sheets.find((s) => s.inline || /rel=["']stylesheet["']/i.test(s.tag));
    report(!firstSheet || boot.at < firstSheet.at, `${file}: theme.global.js comes before the stylesheets`);
  }
  const theme = html.match(/<html[^>]*data-theme=["']([^"']+)["']/i)?.[1];
  if (theme) report(['night', 'marble'].includes(theme), `${file}: data-theme="${theme}" is a known theme`);
  const hex = own.match(HEX);
  report(
    !hex,
    `${file}: no hex colours in the page (inlined package files not counted)`,
    `use token variables, e.g. var(--color-foreground)${
      hex
        ? `; found ${hex[0].trim()} near "${own
            .slice(Math.max(0, hex.index - 40), hex.index + hex[0].length)
            .replace(/\s+/g, ' ')
            .trim()}"`
        : ''
    }`,
  );
  return results;
}
