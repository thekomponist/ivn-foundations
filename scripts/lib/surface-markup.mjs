// Surface markup rules. A pure DOM function: `npm run doctor --
// page.html` runs it on plain HTML pages, and the tests run it in jsdom. The type system cannot see children,
// so these rules catch what the React types cannot:
//   1. forbidden nesting on .ivn-surface: card in card, plate in card, plate in plate;
//   2. data-theme on a clickable card (its ring would use the card's own theme, not the parent's);
//   3. a clickable card with more than one .ivn-surface-link, or with another a / button / input / select /
//      textarea, or with a Surface inside;
//   4. overflow in the inline style of a .ivn-surface (cuts the ring and ripple);
//   5. .ivn-surface-link without .ivn-surface-link-area as its last child, or outside any .ivn-surface.
// Plain JavaScript without imports, so it also runs inside page.evaluate().

/**
 * @param {ParentNode} root a Document or an element
 * @returns {string[]} one message per problem (empty when the markup follows the rules)
 */
export function surfaceMarkupProblems(root) {
  const out = [];
  const name = (el) => {
    const tag = el.tagName.toLowerCase();
    const s = el.getAttribute('data-surface');
    const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return `<${tag} class="ivn-surface"${s ? ` data-surface="${s}"` : ''}> "${text}"`;
  };
  const surfaceOf = (el) => el.getAttribute('data-surface');
  for (const el of root.querySelectorAll('.ivn-surface')) {
    const mine = surfaceOf(el);
    if (mine === 'card' || mine === 'plate') {
      const outer = el.parentElement?.closest('[data-surface]');
      const theirs = outer && surfaceOf(outer);
      if (theirs === 'card' || (mine === 'plate' && theirs === 'plate'))
        out.push(`${name(el)}: ${mine} inside ${theirs} is not allowed; use variant="outline" or card on plate`);
    }
    const style = el.getAttribute('style') || '';
    if (/(^|;)\s*overflow(-[xy]|-inline|-block)?\s*:/i.test(style))
      out.push(`${name(el)}: overflow on a Surface cuts the focus ring and ripple`);
    const links = [...el.querySelectorAll('.ivn-surface-link')].filter((a) => a.closest('.ivn-surface') === el);
    if (!links.length) continue;
    if (el.hasAttribute('data-theme'))
      out.push(`${name(el)}: a clickable card takes no data-theme (its ring needs the parent theme)`);
    if (links.length > 1) out.push(`${name(el)}: a clickable card has one SurfaceLink, found ${links.length}`);
    const others = [...el.querySelectorAll('a[href], button, input, select, textarea')].filter(
      (c) => !c.classList.contains('ivn-surface-link'),
    );
    if (others.length)
      out.push(
        `${name(el)}: a clickable card has no other control (found ${others.map((c) => c.tagName.toLowerCase()).join(', ')}); use a plain card with visible actions`,
      );
    if (el.querySelector('.ivn-surface')) out.push(`${name(el)}: a clickable card has no Surface inside`);
  }
  for (const a of root.querySelectorAll('.ivn-surface-link')) {
    const area = a.lastElementChild;
    if (!area || !area.classList.contains('ivn-surface-link-area'))
      out.push(
        `<a class="ivn-surface-link"> "${(a.textContent || '').trim()}": needs <span class="ivn-surface-link-area" aria-hidden="true"> as its last child`,
      );
    if (!a.closest('.ivn-surface'))
      out.push(`<a class="ivn-surface-link"> "${(a.textContent || '').trim()}": must be inside a .ivn-surface`);
  }
  return out;
}
