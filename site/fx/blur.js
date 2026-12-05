// IVN showcase effects: blur on scroll. An element marked data-fx-blur (a heading, a large sentence or a visual;
// never body text or tables) comes in from blurred, faded and a little lower, and is sharp by the time its top is
// 30% up the screen. When it slides under the page header it blurs and fades again.
// The hidden state is only ever set here: without GSAP, or with reduced motion, nothing changes and all is shown.
// ScrollTrigger drives the updates; the look is computed from the element's position, so going back up reverses it.
(function () {
  'use strict';
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const blocks = Array.from(document.querySelectorAll('[data-fx-blur]'));
  if (!gsap || !ScrollTrigger || !blocks.length) return;
  gsap.registerPlugin(ScrollTrigger);

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.ivn-page-header');
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let triggers = [];

  function lengths() {
    const root = getComputedStyle(document.documentElement);
    return {
      blur: parseFloat(root.getPropertyValue('--fx-blur-max')) || 0,
      rise: parseFloat(root.getPropertyValue('--fx-blur-rise')) || 0,
    };
  }

  function apply(el, values) {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const top = header ? header.getBoundingClientRect().bottom : 0;
    const enter = clamp((vh - r.top) / (vh * 0.3));
    const exit = clamp((top - r.top) / Math.max(1, r.height));
    gsap.set(el, {
      opacity: enter * (1 - 0.85 * exit),
      y: values.rise * (1 - enter),
      filter: 'blur(' + (values.blur * (1 - enter) + (values.blur / 2) * exit).toFixed(2) + 'px)',
    });
  }

  let values = lengths();

  function build() {
    values = lengths();
    triggers = blocks.map((el) => {
      apply(el, values);
      return ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: () => apply(el, values),
        onToggle: () => apply(el, values),
      });
    });
  }

  // A resize moves every block without a scroll, so the look is worked out again once ScrollTrigger has measured
  // the new layout (and the lengths again, in case a breakpoint changed them).
  ScrollTrigger.addEventListener('refresh', () => {
    if (!triggers.length) return;
    values = lengths();
    blocks.forEach((el) => apply(el, values));
  });

  function clear() {
    triggers.forEach((t) => t.kill());
    triggers = [];
    gsap.set(blocks, { clearProps: 'opacity,transform,filter' });
  }

  function refresh() {
    clear();
    if (!motionQuery.matches) build();
    ScrollTrigger.refresh();
  }

  if (!motionQuery.matches) build();
  motionQuery.addEventListener('change', refresh);
  if (document.fonts) document.fonts.ready.then(() => triggers.length && refresh());
})();
