// IVN showcase effects: glint. A comet of gold light (a bright head and a fading tail) runs along the edge of an
// element marked data-fx-glint (a button, a card or a plate), then rests. Use it on one element per screen.
// The package keeps ::before and ::after of buttons for the focus ripple, so the comet is a child <svg>.
// Five rects share one moving end point; their dashes get shorter and brighter toward the head (fx.css A4).
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  function fit(host, svg) {
    const style = getComputedStyle(host);
    const border = parseFloat(style.borderTopWidth) || 0;
    const gap = parseFloat(style.getPropertyValue('--fx-glint-gap')) || 0;
    host.style.setProperty('--fx-glint-border', border + 'px');
    const w = host.offsetWidth + 2 * gap;
    const h = host.offsetHeight + 2 * gap;
    const radius = Math.min((parseFloat(style.borderTopLeftRadius) || 0) + gap, h / 2, w / 2);
    for (const rect of svg.children) {
      rect.setAttribute('width', String(Math.max(0, w - 1)));
      rect.setAttribute('height', String(Math.max(0, h - 1)));
      rect.setAttribute('rx', String(Math.max(0, radius - 0.5)));
    }
  }

  function mount(host) {
    if (host.querySelector(':scope > svg.fx-glint')) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'fx-glint');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    for (let i = 0; i < 5; i += 1) {
      const rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('x', '0.5');
      rect.setAttribute('y', '0.5');
      rect.setAttribute('pathLength', '100');
      svg.append(rect);
    }
    host.append(svg);
    fit(host, svg);
    new ResizeObserver(() => fit(host, svg)).observe(host);
    new IntersectionObserver((entries) => {
      host.toggleAttribute('data-fx-paused', !entries[entries.length - 1].isIntersecting);
    }).observe(host);
  }

  document.querySelectorAll('[data-fx-glint]').forEach(mount);
})();
