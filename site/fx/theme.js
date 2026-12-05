// IVN showcase effects: the theme toggle (button[data-fx-theme-toggle]). Load after core.js and theme.global.js.
//   One icon button: the moon in Night, the sun in Marble (fx.css shows the right one from <html data-theme>).
//   A click sets the other theme through window.IVNTheme (so the choice is saved), sparkles around the icon,
//   and runs the switch as a view transition: the new theme grows as a circle from the button, sharpening
//   from a soft blur, while the old one dims a little. Timing comes from --fx-theme-duration and
//   --fx-theme-easing. With reduced motion, or without view transitions, the theme switches at once and
//   nothing sparkles. The aria-label always names the theme the button switches to.
(function () {
  'use strict';
  const LABEL = { night: 'Switch to Marble', marble: 'Switch to Night' };
  const SPARKS = 8;
  const root = document.documentElement;
  const reduced = () => (window.IVNFx ? window.IVNFx.reducedMotion() : false);
  const current = () =>
    window.IVNTheme ? window.IVNTheme.get() : root.dataset.theme === 'marble' ? 'marble' : 'night';
  const toggles = () => document.querySelectorAll('[data-fx-theme-toggle]');

  // Transitions never overlap: starting a view transition while another one animates can crash the tab in
  // Chrome. A click during a transition only flips the wish (so a double click comes back to where it started);
  // when the running transition ends, the next one plays if the wish still differs from the theme on screen.
  let wanted = null; // the theme the last click asked for
  let active = null; // the running transition, while it runs

  function sync() {
    const theme = current();
    toggles().forEach((button) => button.setAttribute('aria-label', LABEL[theme]));
  }

  function setTheme(theme) {
    if (window.IVNTheme) window.IVNTheme.set(theme);
    else root.dataset.theme = theme;
    sync();
  }

  function token(name, fallback) {
    return getComputedStyle(root).getPropertyValue(name).trim() || fallback;
  }

  function ms(value) {
    const n = parseFloat(value);
    return /ms$/.test(value) ? n : n * 1000;
  }

  function sparkle(button) {
    for (let i = 0; i < SPARKS; i += 1) {
      const spark = document.createElement('span');
      spark.className = 'fx-spark';
      spark.setAttribute('aria-hidden', 'true');
      if (i % 2) spark.dataset.shape = 'dot';
      const angle = (360 / SPARKS) * i + (Math.random() * 20 - 10);
      spark.style.setProperty('--fx-spark-angle', angle + 'deg');
      spark.style.setProperty('--fx-spark-reach', 16 + Math.random() * 10 + 'px');
      spark.style.setProperty('--fx-spark-delay', Math.round(Math.random() * 80) + 'ms');
      spark.addEventListener('animationend', () => spark.remove(), { once: true });
      button.append(spark);
      setTimeout(() => spark.remove(), 1500); // in case the animation never runs (hidden tab)
    }
    button.removeAttribute('data-fx-turned');
    void button.offsetWidth; // restart the icon turn on a quick second click
    button.setAttribute('data-fx-turned', '');
  }

  function reveal(button, theme) {
    const box = button.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const duration = ms(token('--fx-theme-duration', '1100ms'));
    const easing = token('--fx-theme-easing', 'ease-out');
    const transition = document.startViewTransition(() => setTheme(theme));
    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`],
            filter: ['blur(10px) brightness(1.25)', 'blur(0px) brightness(1)'],
          },
          { duration, easing, pseudoElement: '::view-transition-new(root)' },
        );
        root.animate(
          { filter: ['brightness(1)', 'brightness(0.7)'], transform: ['scale(1)', 'scale(1.015)'] },
          { duration, easing, pseudoElement: '::view-transition-old(root)' },
        );
      })
      .catch(() => {}); // skipped (hidden tab): the theme is still set
    return transition.finished.catch(() => {});
  }

  function run(button) {
    active = reveal(button, wanted).finally(() => {
      active = null;
      if (wanted && wanted !== current()) run(button);
      else wanted = null;
    });
  }

  // While a view transition runs, its pseudo-elements cover the page and pointer clicks land on <html>, not on
  // the button. A click inside the button's box then still counts as a click on it.
  function hit(event) {
    const direct = event.target.closest && event.target.closest('[data-fx-theme-toggle]');
    if (direct || !active || event.target !== root) return direct;
    return [...toggles()].find((button) => {
      const box = button.getBoundingClientRect();
      return (
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom
      );
    });
  }

  document.addEventListener('click', (event) => {
    const button = hit(event);
    if (!button) return;
    const theme = (wanted || current()) === 'night' ? 'marble' : 'night';
    if (reduced() || typeof document.startViewTransition !== 'function') {
      wanted = null;
      setTheme(theme);
      return;
    }
    wanted = theme;
    sparkle(button);
    if (!active) run(button);
  });

  document.addEventListener('ivn:themechange', sync);
  window.addEventListener('storage', () => requestAnimationFrame(sync));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
})();
