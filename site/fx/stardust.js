// IVN showcase effects: stardust. The word "IVN", set in the display face (Cinzel), drawn as star dust on
// canvas[data-fx-stardust] in the footer. Dust near the pointer drifts away (--fx-dust-repel) and springs back
// home when the pointer leaves. Plain text drawn to canvas, not the IVN logo. Dots are --fx-sky-ink, a few gold.
(function () {
  'use strict';
  const canvas = document.querySelector('canvas[data-fx-stardust]');
  if (!canvas || !window.IVNFx) return;
  const { color, canvasLoop } = window.IVNFx;

  const TAU = Math.PI * 2;
  const phone = window.matchMedia('(max-width: 640px)');
  // The pointer in viewport pixels; the canvas box is cached and refreshed on resize and scroll, so a pointer
  // move does not force a layout.
  const pointer = { x: -1e4, y: -1e4 };
  let box = { left: 0, top: 0, width: 0, height: 0 };
  let atRest = true;
  let points = [];
  let ink = [0, 0, 0];
  let gold = [0, 0, 0];
  let repel = 90;

  // Same dust on every visit: a small seeded random number generator.
  function seeded(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function token(name) {
    return getComputedStyle(canvas).getPropertyValue(name).trim();
  }

  function readBox() {
    box = canvas.getBoundingClientRect();
  }

  function setup(size) {
    const { w, h } = size;
    readBox();
    atRest = true;
    points = [];
    if (!w || !h) return;
    const step = phone.matches ? 4 : parseFloat(token('--fx-dust-step')) || 5;
    repel = parseFloat(token('--fx-dust-repel')) || 90;
    const family = token('--font-family-display') || 'serif';
    const off = document.createElement('canvas');
    off.width = Math.ceil(w);
    off.height = Math.ceil(h);
    const o = off.getContext('2d', { willReadFrequently: true });
    o.font = '400 100px ' + family;
    const m = o.measureText('IVN');
    const ascent = m.actualBoundingBoxAscent || 70;
    const fontSize = 100 * Math.min((w * 0.9) / m.width, (h * 0.86) / ascent);
    o.font = '400 ' + fontSize + 'px ' + family;
    o.textAlign = 'center';
    o.textBaseline = 'alphabetic';
    o.fillStyle = 'rgb(255 255 255)';
    o.fillText('IVN', w / 2, (h + ascent * (fontSize / 100)) / 2);
    const data = o.getImageData(0, 0, off.width, off.height).data;
    const random = seeded(7);
    for (let y = step / 2; y < h; y += step) {
      for (let x = step / 2; x < w; x += step) {
        if (data[(Math.floor(y) * off.width + Math.floor(x)) * 4 + 3] <= 128) continue;
        points.push({
          hx: x,
          hy: y,
          x,
          y,
          vx: 0,
          vy: 0,
          r: 0.6 + random() * 0.8,
          a: 0.35 + random() * 0.5,
          gold: random() < 0.02,
        });
      }
    }
  }

  function theme() {
    ink = color(canvas, '--fx-sky-ink');
    gold = color(canvas, '--color-gold');
  }

  // Nothing to draw: every dot is home and the pointer is out of reach.
  function idle() {
    const px = pointer.x - box.left;
    const py = pointer.y - box.top;
    const far = px < -repel || py < -repel || px > box.width + repel || py > box.height + repel;
    return atRest && far;
  }

  function frame(time, dt, size) {
    const { ctx } = size;
    if (dt > 0) {
      const k = dt * 60;
      const px = pointer.x - box.left;
      const py = pointer.y - box.top;
      let moving = false;
      for (const p of points) {
        const dx = p.x - px;
        const dy = p.y - py;
        const d = Math.hypot(dx, dy);
        if (d < repel && d > 0.01) {
          const push = (1 - d / repel) * 1.6 * k;
          p.vx += (dx / d) * push;
          p.vy += (dy / d) * push;
        }
        p.vx = (p.vx + (p.hx - p.x) * 0.08 * k) * Math.pow(0.85, k);
        p.vy = (p.vy + (p.hy - p.y) * 0.08 * k) * Math.pow(0.85, k);
        p.x += p.vx * k;
        p.y += p.vy * k;
        if (Math.abs(p.x - p.hx) < 0.02 && Math.abs(p.vx) < 0.02) {
          p.x = p.hx;
          p.vx = 0;
        }
        if (Math.abs(p.y - p.hy) < 0.02 && Math.abs(p.vy) < 0.02) {
          p.y = p.hy;
          p.vy = 0;
        }
        if (p.x !== p.hx || p.y !== p.hy) moving = true;
      }
      atRest = !moving;
    }
    for (const p of points) {
      const c = p.gold ? gold : ink;
      ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + p.a.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, TAU);
      ctx.fill();
    }
  }

  window.addEventListener(
    'pointermove',
    (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    },
    { passive: true },
  );
  window.addEventListener('scroll', readBox, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.x = -1e4;
    pointer.y = -1e4;
  });

  theme();
  const family = getComputedStyle(canvas).getPropertyValue('--font-family-display').trim() || 'serif';
  const ready = document.fonts ? document.fonts.load('400 100px ' + family).catch(() => null) : Promise.resolve();
  ready.then(() => canvasLoop(canvas, { setup, frame, theme, idle }));
})();
