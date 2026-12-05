// IVN showcase effects: sky. A sphere of star dust on canvas[data-fx-sky] that turns slowly (one turn per
// --fx-sky-period) and leans a few degrees toward the pointer (--fx-sky-tilt). Points sit on a Fibonacci sphere,
// so the shape is the same on every visit. Near points are larger and brighter, far ones small and faint.
// No lines, no glow. Colors: --fx-sky-ink (from --color-celestial in Night), and a share (--fx-sky-gold-share) of points in --color-gold.
(function () {
  'use strict';
  const canvas = document.querySelector('canvas[data-fx-sky]');
  if (!canvas || !window.IVNFx) return;
  const { color, canvasLoop } = window.IVNFx;

  const TAU = Math.PI * 2;
  const GOLDEN = Math.PI * (3 - Math.sqrt(5));
  const BASE_TILT = (18 * Math.PI) / 180;
  const CAMERA = 3;
  const phone = window.matchMedia('(max-width: 640px)');

  let points = [];
  let order = [];
  let ink = [0, 0, 0];
  let gold = [0, 0, 0];
  let period = 120000;
  let maxTilt = 0;
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };

  function token(name) {
    return getComputedStyle(canvas).getPropertyValue(name).trim();
  }

  function setup() {
    const count = parseInt(token(phone.matches ? '--fx-sky-points-phone' : '--fx-sky-points'), 10) || 500;
    const share = parseFloat(token('--fx-sky-gold-share')) || 0;
    const every = share > 0 ? Math.round(1 / share) : 0;
    period = parseFloat(token('--fx-sky-period')) || 120000;
    maxTilt = ((parseFloat(token('--fx-sky-tilt')) || 0) * Math.PI) / 180;
    points = [];
    for (let i = 0; i < count; i += 1) {
      const y = 1 - (2 * (i + 0.5)) / count;
      const r = Math.sqrt(1 - y * y);
      const a = i * GOLDEN;
      points.push({
        x: Math.cos(a) * r,
        y,
        z: Math.sin(a) * r,
        gold: every > 0 && i % every === 0,
        px: 0,
        py: 0,
        pz: 0,
      });
    }
    order = points.map((_, i) => i);
    theme();
  }

  function theme() {
    ink = color(canvas, '--fx-sky-ink');
    gold = color(canvas, '--color-gold');
  }

  function frame(time, dt, size) {
    const { ctx, w, h } = size;
    if (dt > 0) {
      const k = 1 - Math.exp(-dt * 2.5);
      tilt.x += (tilt.tx - tilt.x) * k;
      tilt.y += (tilt.ty - tilt.y) * k;
    }
    const turn = (time / period) * TAU + tilt.y;
    const lean = BASE_TILT + tilt.x;
    const cy = Math.cos(turn);
    const sy = Math.sin(turn);
    const cx = Math.cos(lean);
    const sx = Math.sin(lean);
    const radius = Math.min(w, h) * 0.42;
    for (const p of points) {
      const x1 = p.x * cy + p.z * sy;
      const z1 = -p.x * sy + p.z * cy;
      const y2 = p.y * cx - z1 * sx;
      const z2 = p.y * sx + z1 * cx;
      const f = CAMERA / (CAMERA - z2);
      p.px = w / 2 + x1 * radius * f;
      p.py = h / 2 + y2 * radius * f;
      p.pz = z2;
    }
    order.sort((a, b) => points[a].pz - points[b].pz);
    for (const i of order) {
      const p = points[i];
      const depth = (p.pz + 1) / 2;
      const c = p.gold ? gold : ink;
      ctx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (0.15 + 0.75 * depth).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(p.px, p.py, 0.6 + 1.0 * depth, 0, TAU);
      ctx.fill();
    }
  }

  // The pointer leans the sphere; it relaxes back when the pointer leaves the window. The canvas box is measured
  // once and again only after a scroll or a resize, not on every pointer move.
  let box = null;
  const stale = () => (box = null);
  window.addEventListener('scroll', stale, { passive: true });
  window.addEventListener('resize', stale, { passive: true });
  window.addEventListener(
    'pointermove',
    (event) => {
      const r = box || (box = canvas.getBoundingClientRect());
      const nx = Math.max(-1, Math.min(1, (event.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
      const ny = Math.max(-1, Math.min(1, (event.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
      tilt.ty = nx * maxTilt;
      tilt.tx = ny * maxTilt;
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    tilt.tx = 0;
    tilt.ty = 0;
  });

  canvasLoop(canvas, { setup, frame, theme });
})();
