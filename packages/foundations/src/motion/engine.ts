// Motion engine, parts J0 to J9, plus a full
// teardown (destroy) for React unmount. Shared by @ivn/foundations/motion (React, the animation library loaded
// with import() only when motion may run) and dist/motion.global.js (plain HTML, the library from the page's own
// <script> tags). The library is never imported here at runtime: it is passed in.
//
//   J0. Media queries and token reading (every motion number comes from a --motion-* variable).
//   J1. Curves from tokens.
//   J2. Dust (2D canvas) + dust-free zones + zone checker (maxAlphaInZones).
//   J3. Celestial handoff (data-motion-active, data-motion-celestial="replaced").
//   J4. Library motion: lines, entering content, counters, bars, depth, layered columns.
//   J5. Tabs: a panel that is shown enters (data-motion-tabs, MutationObserver on the hidden attribute).
//   J6. Focus finishes an entering animation.
//   J7. Line checker (checkLines): SVG lines do not pass behind text.
//   J8. Life cycle: build, teardown, reduced motion, hidden tab, theme, font.
//   J9. API (no UI).
//
// Rules: a hidden state is only ever set by script (from-tweens), never by CSS, so a failed script leaves the
// content visible. Every library motion lives in one context; teardown() reverts it. Reduced motion, forced
// colours and print are checked before a single tween is made (canAnimate()). Colours come from the
// --ivn-motion-dust-* hooks on :root (motion.css A1).

import type { gsap as GsapNs } from 'gsap';
import type { ScrollTrigger as ScrollTriggerNs } from 'gsap/ScrollTrigger';
import type { MotionApi, MotionLevel, MotionLineHit, MotionState, MotionTestApi } from './types';

export type Gsap = typeof GsapNs;
export type ScrollTriggerStatic = typeof ScrollTriggerNs;
/** The animation library and its scroll plugin. */
export interface MotionLibrary {
  gsap: Gsap;
  ScrollTrigger: ScrollTriggerStatic;
}

export interface MotionEngineOptions {
  /** The library, when the page already has it (plain HTML: window.gsap and window.ScrollTrigger). */
  library?: MotionLibrary | null;
  /** Loads the library the first time motion may run (React: dynamic import). */
  load?: () => Promise<MotionLibrary>;
}

export interface MotionEngine extends MotionApi, MotionTestApi {
  /** Removes everything the engine added: canvas, attributes, tweens, observers and listeners. */
  destroy(): void;
}

/** Height of the element's box, 0 when it has none (hidden ancestor, display none). */
export function boxHeight(el: Element): number {
  if (el.getClientRects().length === 0) return 0;
  return (el instanceof HTMLElement && el.offsetHeight) || el.getBoundingClientRect().height || 0;
}

/**
 * yPercent for a depth shift of `px` pixels (J4). An element without a box gives 0, never `px x 100`
 * (an element in a hidden tab panel or a closed <details>).
 */
export function depthPercent(px: number, el: Element): number {
  const h = boxHeight(el);
  return h > 0 ? (px / h) * 100 : 0;
}

type Ease = (x: number) => number;
interface Layer {
  share: number;
  r: [number, number];
  alpha: number;
  speed: number;
  depth: number;
  role: 'far' | 'near';
  accent?: number;
}
interface Enter {
  y: number;
  dur: number;
  stagger: number;
}
interface Level {
  dust: { perScreen: number; fps: number; twinkle: number; twPeriod: [number, number]; layers: Layer[] };
  draw: number;
  glint: { len: number; travel: number; rest: number };
  text: Enter;
  rows: Enter;
  cards: Enter;
  tab: Enter;
  count: number;
  grow: number;
  depthRange: number;
  scrub: number;
  columns: { range: number; speed: number };
}
interface Shared {
  clearance: number;
  fade: number;
  refArea: number;
  scaleMin: number;
  scaleMax: number;
  dprMax: number;
  zoneInterval: number;
  start: number;
  heroDelay: number;
  dotStart: number;
  jitter: number;
  loadDelay: number;
}
interface Particle {
  x: number;
  y: number;
  r: number;
  a: number;
  depth: number;
  speed: number;
  role: 'far' | 'near' | 'accent';
  f1: number;
  f2: number;
  p1: number;
  p2: number;
  tw: number;
  tp: number;
}
type Rgb = [number, number, number] | null;
type Tween = ReturnType<Gsap['from']>;
type Context = ReturnType<Gsap['context']>;

/* ---------- J1. Curves from tokens (cubic-bezier in --motion-easing-*) ---------- */
function bezier(x1: number, y1: number, x2: number, y2: number): Ease {
  const a = (p1: number, p2: number) => 1 - 3 * p2 + 3 * p1;
  const b = (p1: number, p2: number) => 3 * p2 - 6 * p1;
  const c = (p1: number) => 3 * p1;
  const calc = (t: number, p1: number, p2: number) => ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t;
  const slope = (t: number, p1: number, p2: number) => 3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1);
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const s = slope(t, x1, x2);
      if (Math.abs(s) < 1e-6) break;
      t -= (calc(t, x1, x2) - x) / s;
    }
    t = Math.min(1, Math.max(0, t));
    return calc(t, y1, y2);
  };
}
// Fallback curves when a token is missing: the shape of the token curves (motion.easing.out, ease-in-out sine).
const fallbackOut: Ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const fallbackDrift: Ease = (x) => -(Math.cos(Math.PI * x) - 1) / 2;

/* ---------- J2 helpers: surfaces and text ---------- */
function hasOwnBg(el: Element): boolean {
  const c = getComputedStyle(el).backgroundColor;
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m || !m[1]) return false;
  const p = m[1]
    .split(/[ ,/]+/)
    .filter(Boolean)
    .map(parseFloat);
  return p.length < 4 || (p[3] ?? 0) > 0;
}
/** On the page background: no ancestor (itself included) with a background of its own up to <body>. */
function onPage(el: Element): boolean {
  for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) {
    if (hasOwnBg(e)) return false;
  }
  return true;
}
function hasOwnText(el: Element): boolean {
  for (let n = el.firstChild; n; n = n.nextSibling) {
    if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim()) return true;
  }
  return false;
}
const CONTROL = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';

function rgb(str: string): Rgb {
  const s = (str || '').trim();
  if (s.charAt(0) === '#') {
    let h = s.slice(1);
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = s.match(/rgba?\(([^)]+)\)/);
  if (m && m[1]) {
    const p = m[1]
      .split(/[ ,/]+/)
      .filter(Boolean)
      .slice(0, 3)
      .map(parseFloat);
    return [p[0] ?? 0, p[1] ?? 0, p[2] ?? 0];
  }
  return null;
}
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function createMotionEngine(options: MotionEngineOptions = {}): MotionEngine {
  /* ---------- J0. Media queries and tokens ---------- */
  const root = document.documentElement;
  let lib: MotionLibrary | null = options.library ?? null;
  let loading = false;
  let destroyed = false;
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqForced = window.matchMedia('(forced-colors: active)');
  const mqPrint = window.matchMedia('print');
  const mqWide = window.matchMedia('(min-width: 641px)');

  const prop = (name: string) => getComputedStyle(root).getPropertyValue(name).trim();
  // Token value: "700ms" -> 0.7 (seconds, the library's unit), "12px" -> 12, "0.92" -> 0.92.
  function tok(name: string): number {
    const v = prop('--motion-' + name);
    if (!v) return 0;
    const n = parseFloat(v);
    if (/ms$/.test(v)) return n / 1000;
    return n;
  }
  function readLevel(name: MotionLevel): Level {
    const p = name + '-';
    const layer = (key: string, role: 'far' | 'near'): Layer | null => {
      if (!prop('--motion-' + p + 'dust-' + key + '-share')) return null;
      const q = p + 'dust-' + key + '-';
      return {
        share: tok(q + 'share'),
        r: [tok(q + 'radius-min'), tok(q + 'radius-max')],
        alpha: tok(q + 'alpha'),
        speed: tok(q + 'speed'),
        depth: tok(q + 'depth'),
        role,
      };
    };
    const enter = (key: string): Enter => {
      const q = p + 'enter-' + key + '-';
      return { y: tok(q + 'distance'), dur: tok(q + 'duration'), stagger: tok(q + 'stagger') };
    };
    const far = layer('far', 'far');
    const mid = layer('mid', 'near');
    const near = layer('near', 'near');
    if (near) near.accent = tok(p + 'dust-accent-share');
    return {
      dust: {
        perScreen: tok(p + 'dust-count'),
        fps: tok(p + 'dust-fps'),
        twinkle: tok(p + 'dust-twinkle'),
        twPeriod: [tok(p + 'dust-twinkle-period-min'), tok(p + 'dust-twinkle-period-max')],
        layers: [far, mid, near].filter((l): l is Layer => l !== null),
      },
      draw: tok(p + 'line-draw'),
      glint: {
        len: tok(p + 'line-glint-length'),
        travel: tok(p + 'line-glint-travel'),
        rest: tok(p + 'line-glint-rest'),
      },
      text: enter('text'),
      rows: enter('rows'),
      cards: enter('cards'),
      tab: enter('tab'),
      count: tok(p + 'count-duration'),
      grow: tok(p + 'grow-duration'),
      depthRange: tok(p + 'depth-range'),
      scrub: tok(p + 'depth-scrub'),
      columns: { range: tok(p + 'columns-range'), speed: tok(p + 'columns-speed') },
    };
  }
  let LEVELS: Record<MotionLevel, Level>;
  let SHARED: Shared;
  let EASE_OUT: Ease = fallbackOut;
  let EASE_DRIFT: Ease = fallbackDrift;
  function tokenEase(name: string, fallback: Ease): Ease {
    const m = prop(name).match(/cubic-bezier\(([^)]+)\)/);
    if (!m || !m[1]) return fallback;
    const p = m[1].split(',').map(parseFloat);
    return bezier(p[0] ?? 0, p[1] ?? 0, p[2] ?? 1, p[3] ?? 1);
  }
  function readTokens() {
    LEVELS = { calm: readLevel('calm'), cinematic: readLevel('cinematic') };
    SHARED = {
      clearance: tok('dust-clearance'),
      fade: tok('dust-fade'),
      refArea: tok('dust-reference-width') * tok('dust-reference-height') || 1,
      scaleMin: tok('dust-scale-min'),
      scaleMax: tok('dust-scale-max'),
      dprMax: tok('dust-dpr-max') || 1,
      zoneInterval: tok('dust-zone-interval') * 1000,
      start: tok('scroll-trigger-start'),
      heroDelay: tok('line-hero-delay'),
      dotStart: tok('line-dot-start'),
      jitter: tok('line-glint-jitter'),
      loadDelay: tok('enter-load-delay'),
    };
    // J1: the curves, read with the tokens (CSS may load after the script in React).
    EASE_OUT = tokenEase('--motion-easing-out', fallbackOut);
    EASE_DRIFT = tokenEase('--motion-celestial-drift-easing', fallbackDrift);
  }
  function levelName(el: Element | null): MotionLevel {
    const host = el && el.closest ? el.closest('[data-motion-level]') : null;
    const v = (host || root).getAttribute('data-motion-level');
    return v === 'cinematic' ? 'cinematic' : 'calm';
  }
  const levelOf = (el: Element) => LEVELS[levelName(el)];
  const startLine = () => 'top ' + Math.round(SHARED.start * 100) + '%';

  const state = { paused: false, firstBuild: true };
  // Motion may run as far as the user and the page are concerned (the library may still be loading).
  const wantsMotion = () => !state.paused && !mqReduce.matches && !mqForced.matches && !mqPrint.matches;
  const canAnimate = () => !!lib && wantsMotion();

  /* ---------- J2. Dust (2D canvas) ---------- */
  const dust = (() => {
    let canvas: HTMLCanvasElement | null = null;
    let cx: CanvasRenderingContext2D | null = null;
    let parts: Particle[] = [];
    let raf = 0;
    let last = 0;
    let simT = 0;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let colors: Record<'far' | 'near' | 'accent', Rgb> = { far: null, near: null, accent: null };
    let zones: [number, number, number, number][] = [];
    let zoneEls: Element[] = [];
    let zoneTimer = 0;

    function readColors() {
      const cs = getComputedStyle(root);
      colors = {
        far: rgb(cs.getPropertyValue('--ivn-motion-dust-far')),
        near: rgb(cs.getPropertyValue('--ivn-motion-dust-near')),
        accent: rgb(cs.getPropertyValue('--ivn-motion-dust-accent')),
      };
    }
    function seed() {
      const cfg = LEVELS[levelName(root)].dust;
      const area = (W * H) / SHARED.refArea;
      const total = Math.round(cfg.perScreen * Math.max(SHARED.scaleMin, Math.min(SHARED.scaleMax, area)));
      parts = [];
      cfg.layers.forEach((layer) => {
        const n = Math.round(total * layer.share);
        for (let i = 0; i < n; i++) {
          parts.push({
            x: Math.random() * W,
            y: Math.random() * H,
            r: rand(layer.r[0], layer.r[1]),
            a: layer.alpha,
            depth: layer.depth,
            speed: layer.speed,
            role: Math.random() < (layer.accent || 0) ? 'accent' : layer.role,
            f1: rand(0.04, 0.12),
            f2: rand(0.04, 0.12),
            p1: rand(0, 6.283),
            p2: rand(0, 6.283),
            tw: rand(cfg.twPeriod[0], cfg.twPeriod[1]),
            tp: rand(0, 6.283),
          });
        }
      });
    }
    function resize() {
      if (!canvas || !cx) return;
      dpr = Math.min(SHARED.dprMax, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      collectZoneEls();
      draw(0);
    }

    /* Dust-free zones: every element with its own text, or a control, on the page background.
       [tabindex="-1"] (e.g. <main>) is not a control, otherwise the whole page would be a zone. On the page
       background = no ancestor with a background up to <body>; the element itself may have one (a solid button
       is a control, so its box + clearance stays clear too). When the dust is still (no loop), the frame is drawn
       again with the new zones, otherwise a font swap after the still frame leaves dust inside a text box. */
    function collectZoneEls() {
      zoneEls = [];
      if (!canvas) return;
      const all = document.body.querySelectorAll('*');
      for (let i = 0; i < all.length; i++) {
        const el = all[i] as Element;
        if (el === canvas || el.closest('svg, script, style')) continue;
        if ((hasOwnText(el) || el.matches(CONTROL)) && (!el.parentElement || onPage(el.parentElement)))
          zoneEls.push(el);
      }
      refreshZones();
      if (!raf) draw(0);
    }
    function refreshZones() {
      zones = [];
      const pad = SHARED.clearance;
      const fade = SHARED.fade;
      for (const el of zoneEls) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (r.bottom < -pad - fade || r.top > H + pad + fade) continue;
        zones.push([r.left - pad, r.top - pad, r.right + pad, r.bottom + pad]);
      }
    }
    function clearance(x: number, y: number, rad: number) {
      let m = 1;
      const fade = SHARED.fade;
      for (const z of zones) {
        const dx = Math.max(z[0] - x, 0, x - z[2]);
        const dy = Math.max(z[1] - y, 0, y - z[3]);
        const d = Math.sqrt(dx * dx + dy * dy) - rad;
        if (d <= 0) return 0;
        if (d < fade) m = Math.min(m, d / fade);
      }
      return m;
    }

    function draw(dt: number) {
      if (!cx) return;
      const cfg = LEVELS[levelName(root)].dust;
      const sy = canAnimate() ? window.scrollY : 0;
      cx.clearRect(0, 0, W, H);
      const span = H + 40;
      for (const p of parts) {
        if (dt) {
          p.x += Math.sin(simT * p.f1 + p.p1) * p.speed * dt;
          p.y += Math.cos(simT * p.f2 + p.p2) * p.speed * dt;
          if (p.x < -20) p.x += W + 40;
          else if (p.x > W + 20) p.x -= W + 40;
        }
        let y = p.y - sy * p.depth;
        y = ((((y + 20) % span) + span) % span) - 20;
        let a = p.a;
        if (simT) {
          const tw = 0.5 + 0.5 * Math.sin((simT * 6.283) / p.tw + p.tp);
          a *= 1 - cfg.twinkle * EASE_DRIFT(tw);
        }
        a *= clearance(p.x, y, p.r);
        if (a <= 0.01) continue;
        const c = colors[p.role];
        if (!c) continue;
        cx.fillStyle = 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')';
        cx.beginPath();
        cx.arc(p.x, y, p.r, 0, 6.283);
        cx.fill();
      }
    }
    function loop(now: number) {
      raf = requestAnimationFrame(loop);
      const minStep = 1000 / LEVELS[levelName(root)].dust.fps - 1;
      if (now - last < minStep) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      simT += dt;
      draw(dt);
    }
    function start() {
      stop();
      if (!canvas || !canAnimate() || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
      zoneTimer = window.setInterval(refreshZones, SHARED.zoneInterval);
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (zoneTimer) window.clearInterval(zoneTimer);
      zoneTimer = 0;
    }
    function still() {
      stop();
      refreshZones();
      draw(0);
    }
    function create() {
      if (canvas || !document.body.hasAttribute('data-motion-dust') || mqForced.matches || mqPrint.matches) return;
      canvas = document.createElement('canvas');
      canvas.className = 'ivn-motion-dust';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(canvas, document.body.firstChild);
      cx = canvas.getContext('2d');
      readColors();
      resize();
    }
    function destroy() {
      stop();
      if (canvas) canvas.remove();
      canvas = null;
      cx = null;
      zoneEls = [];
      zones = [];
      parts = [];
    }
    function maxAlphaInZones(): number | null {
      // Zone checker: the largest pixel alpha inside the box (without clearance) of any
      // text or control visible on screen. Must be 0.
      if (!cx) return null;
      let worst = 0;
      for (const el of zoneEls) {
        const r = el.getBoundingClientRect();
        const x0 = Math.max(0, Math.floor(r.left));
        const y0 = Math.max(0, Math.floor(r.top));
        const x1 = Math.min(W, Math.ceil(r.right));
        const y1 = Math.min(H, Math.ceil(r.bottom));
        if (x1 <= x0 || y1 <= y0) continue;
        const d = cx.getImageData(
          Math.floor(x0 * dpr),
          Math.floor(y0 * dpr),
          Math.ceil((x1 - x0) * dpr),
          Math.ceil((y1 - y0) * dpr),
        ).data;
        for (let i = 3; i < d.length; i += 4) if ((d[i] ?? 0) > worst) worst = d[i] ?? 0;
      }
      return worst;
    }
    return {
      // Scroll: the zones are measured again on every scroll event (text moves), not only every zone-interval.
      scroll() {
        if (!canvas) return;
        refreshZones();
        if (!raf) draw(0);
      },
      create,
      destroy,
      start,
      still,
      resize,
      reseed() {
        if (canvas) {
          seed();
          draw(0);
        }
      },
      theme() {
        if (canvas) {
          readColors();
          collectZoneEls();
          draw(0);
        }
      },
      zones: collectZoneEls,
      maxAlphaInZones,
      exists: () => !!canvas,
      running: () => !!raf,
      count: () => parts.length,
    };
  })();

  /* ---------- J3. Celestial handoff ---------- */
  // While the canvas exists: data-motion-active on <html>, and every [data-celestial] on the page background is
  // marked "replaced" (motion.css A5 turns its CSS stars off). Sections with a background of their own are not.
  function celestialHandoff() {
    const on = dust.exists();
    root.toggleAttribute('data-motion-active', on);
    document.querySelectorAll('[data-celestial]').forEach((sec) => {
      if (on && onPage(sec)) sec.setAttribute('data-motion-celestial', 'replaced');
      else sec.removeAttribute('data-motion-celestial');
    });
  }

  /* ---------- J4. Library motion ---------- */
  let ctx: Context | null = null;
  let enterTweens: Tween[] = [];
  const mark = (tw: Tween) => {
    enterTweens.push(tw);
    return tw;
  };
  const seen = (el: Element) => el.getBoundingClientRect().top < window.innerHeight * SHARED.start;
  const ownerSvg = (el: Element) => (el instanceof SVGElement ? el.ownerSVGElement : null);

  function enterTween(
    g: Gsap,
    targets: Element[] | HTMLCollection,
    cfg: Enter,
    trigger: Element | null,
    extra?: Record<string, unknown>,
  ) {
    const vars: Record<string, unknown> = {
      opacity: 0,
      y: cfg.y,
      duration: cfg.dur,
      stagger: cfg.stagger,
      ease: EASE_OUT,
      clearProps: 'opacity,transform',
    };
    if (trigger) vars.scrollTrigger = { trigger, start: startLine(), once: true };
    if (extra) Object.assign(vars, extra);
    return mark(g.from(Array.from(targets), vars));
  }
  function drawIn(g: Gsap, el: Element, trigger: Element | null, delay?: number) {
    const lv = levelOf(el);
    const vars: Record<string, unknown> = { duration: lv.draw, ease: EASE_OUT, delay: delay || 0 };
    if (trigger) vars.scrollTrigger = { trigger, start: startLine(), once: true };
    const tag = el.tagName.toLowerCase();
    if (tag === 'path' || tag === 'line' || tag === 'polyline') {
      el.setAttribute('pathLength', '1000');
      mark(
        g.fromTo(
          el,
          { strokeDasharray: '1000 1000', strokeDashoffset: 1000 },
          Object.assign(vars, { strokeDashoffset: 0, clearProps: 'stroke-dasharray,stroke-dashoffset' }),
        ),
      );
    } else if (tag === 'circle') {
      mark(
        g.from(
          el,
          Object.assign(vars, {
            opacity: 0,
            scale: 0,
            transformOrigin: '50% 50%',
            delay: (delay || 0) + lv.draw * SHARED.dotStart,
          }),
        ),
      );
    } else {
      mark(g.from(el, Object.assign(vars, { scaleX: 0, clearProps: 'transform' })));
    }
  }
  function glint(g: Gsap, ST: ScrollTriggerStatic, el: Element) {
    const lv = levelOf(el);
    el.setAttribute('pathLength', '1000');
    const gl = lv.glint;
    const dash = 1000 * gl.len;
    const tl = g.timeline({
      repeat: -1,
      repeatDelay: gl.rest,
      delay: lv.draw + Math.random() * SHARED.jitter,
      paused: true,
    });
    tl.fromTo(
      el,
      { strokeDasharray: dash + ' 2000', strokeDashoffset: dash },
      { strokeDashoffset: -1000, duration: gl.travel, ease: 'none' },
    );
    // Runs only while its SVG is on screen.
    ST.create({
      trigger: ownerSvg(el) ?? el,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => {
        if (self.isActive) tl.play();
        else tl.pause();
      },
    });
  }
  function counter(g: Gsap, el: HTMLElement) {
    const lv = levelOf(el);
    const finalText = (el.textContent || '').trim();
    const target = parseInt(finalText.replace(/\D/g, ''), 10) || 0;
    el.style.setProperty('--ivn-motion-ch', String(finalText.length));
    const obj = { v: 0 };
    const locale = (el.closest('[lang]') || root).getAttribute('lang') || undefined;
    const tw = g.to(obj, {
      v: target,
      duration: lv.count,
      ease: EASE_OUT,
      scrollTrigger: { trigger: el, start: startLine(), once: true },
      onStart: () => {
        el.textContent = '0';
      },
      onUpdate: () => {
        el.textContent = Math.round(obj.v).toLocaleString(locale);
      },
      onComplete: () => {
        el.textContent = finalText;
      },
    });
    mark(tw);
    if (seen(el)) tw.progress(1);
    return () => {
      el.textContent = finalText;
      el.style.removeProperty('--ivn-motion-ch');
    };
  }
  function columns(g: Gsap, ST: ScrollTriggerStatic, wrap: HTMLElement, cleanups: (() => void)[]) {
    const lv = levelOf(wrap);
    const cols = wrap.querySelectorAll<HTMLElement>('.ivn-motion-column');
    cols.forEach((col) => {
      const s = parseFloat(col.getAttribute('data-motion-speed') || '') || 1;
      g.fromTo(
        col,
        { y: s * lv.columns.range },
        {
          y: 0,
          ease: 'none',
          scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'center center', scrub: lv.scrub },
        },
      );
    });
    if (!lv.columns.speed || !mqWide.matches) return;
    wrap.style.setProperty('--ivn-motion-column-height', wrap.offsetHeight + 'px');
    wrap.setAttribute('data-motion-marquee', '');
    const loops: ReturnType<Gsap['to']>[] = [];
    cols.forEach((col) => {
      const track = col.querySelector<HTMLElement>('.ivn-motion-track');
      if (!track) return;
      const s = parseFloat(col.getAttribute('data-motion-speed') || '') || 1;
      const kids = Array.from(track.children);
      const gap = parseFloat(getComputedStyle(track).rowGap) || 0;
      const h = track.scrollHeight + gap;
      kids.forEach((k) => {
        const c = k.cloneNode(true) as Element;
        c.setAttribute('aria-hidden', 'true');
        c.setAttribute('inert', '');
        c.setAttribute('data-motion-clone', '');
        c.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
        c.removeAttribute('id');
        track.appendChild(c);
      });
      loops.push(g.to(track, { y: -h, duration: h / (lv.columns.speed * s), ease: 'none', repeat: -1, paused: true }));
    });
    let hold = false;
    let inView = false;
    const sync = () =>
      loops.forEach((t) => {
        if (inView && !hold) t.play();
        else t.pause();
      });
    ST.create({
      trigger: wrap,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => {
        inView = self.isActive;
        sync();
      },
    });
    const on = () => {
      hold = true;
      sync();
    };
    const off = () => {
      hold = wrap.matches(':hover') || wrap.contains(document.activeElement);
      sync();
    };
    const outLater = () => setTimeout(off, 0);
    wrap.addEventListener('pointerenter', on);
    wrap.addEventListener('pointerleave', off);
    wrap.addEventListener('focusin', on);
    wrap.addEventListener('focusout', outLater);
    cleanups.push(() => {
      wrap.removeEventListener('pointerenter', on);
      wrap.removeEventListener('pointerleave', off);
      wrap.removeEventListener('focusin', on);
      wrap.removeEventListener('focusout', outLater);
      wrap.querySelectorAll('[data-motion-clone]').forEach((c) => c.remove());
      wrap.removeAttribute('data-motion-marquee');
      wrap.style.removeProperty('--ivn-motion-column-height');
    });
  }

  function build() {
    if (!canAnimate() || !lib) return;
    const { gsap: g, ScrollTrigger: ST } = lib;
    const first = state.firstBuild;
    state.firstBuild = false;
    ctx = g.context(() => {
      const cleanups: (() => void)[] = [];
      // Lines: those on screen at load (hero) draw once at load; the others when they come into view.
      document.querySelectorAll('[data-motion-draw]').forEach((el) => {
        if (seen(el)) {
          if (first) drawIn(g, el, null, SHARED.heroDelay);
          return;
        }
        drawIn(g, el, ownerSvg(el) || el);
      });
      document.querySelectorAll('[data-motion-flow]').forEach((el) => glint(g, ST, el));
      // Entering content.
      document.querySelectorAll('[data-motion-enter]').forEach((el) => {
        const kind = el.getAttribute('data-motion-enter');
        const lv = levelOf(el);
        if (kind === 'load') {
          if (first) enterTween(g, el.children, lv.text, null, { delay: SHARED.loadDelay });
          return;
        }
        if (seen(el)) return;
        enterTween(g, el.children, kind === 'rows' ? lv.rows : kind === 'cards' ? lv.cards : lv.text, el);
      });
      document.querySelectorAll('[data-motion-grow]').forEach((el) => {
        if (seen(el)) return;
        mark(
          g.from(el, {
            scaleX: 0,
            duration: levelOf(el).grow,
            ease: EASE_OUT,
            clearProps: 'transform',
            scrollTrigger: { trigger: el, start: startLine(), once: true },
          }),
        );
      });
      document.querySelectorAll<HTMLElement>('[data-motion-count]').forEach((el) => cleanups.push(counter(g, el)));
      // Depth on scroll (yPercent, so it does not collide with the entering y). An element without a box (inside a
      // hidden tab panel or a closed <details>) gets 0, and one ResizeObserver refreshes the triggers once, at the
      // next frame, when such an element gets a height.
      const depthEls = document.querySelectorAll<HTMLElement>('[data-motion-depth]');
      depthEls.forEach((el) => {
        const lv = levelOf(el);
        const px = (parseFloat(el.getAttribute('data-motion-depth') || '') || 0) * lv.depthRange;
        g.fromTo(
          el,
          { yPercent: () => depthPercent(px, el) },
          {
            yPercent: () => depthPercent(-px, el),
            ease: 'none',
            // A ScrollTrigger option (on the tween GSAP ignores it and warns): the yPercent functions run again
            // on every refresh, so an element shown later gets its real height (B1).
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: lv.scrub,
              invalidateOnRefresh: true,
            },
          },
        );
      });
      if (depthEls.length && typeof ResizeObserver !== 'undefined') {
        const heights = new Map<Element, number>();
        depthEls.forEach((el) => heights.set(el, boxHeight(el)));
        let frame = 0;
        const ro = new ResizeObserver((entries) => {
          let shown = false;
          for (const entry of entries) {
            const h = boxHeight(entry.target);
            if (!heights.get(entry.target) && h > 0) shown = true;
            heights.set(entry.target, h);
          }
          if (!shown || frame) return;
          frame = requestAnimationFrame(() => {
            frame = 0;
            if (!destroyed && lib) lib.ScrollTrigger.refresh();
          });
        });
        depthEls.forEach((el) => ro.observe(el));
        cleanups.push(() => {
          ro.disconnect();
          if (frame) cancelAnimationFrame(frame);
        });
      }
      document.querySelectorAll<HTMLElement>('[data-motion-columns]').forEach((wrap) => columns(g, ST, wrap, cleanups));
      return () => cleanups.forEach((f) => f());
    });
    ST.refresh();
  }
  function teardown() {
    // Content still entering outside the context (tab change) is finished first, then everything is reverted.
    enterTweens.forEach((t) => t.progress(1));
    if (ctx) {
      ctx.revert();
      ctx = null;
    }
    enterTweens = [];
    document.querySelectorAll('[data-motion-flow], [data-motion-draw]').forEach((el) => {
      el.removeAttribute('pathLength');
    });
  }

  /* ---------- J5. Tabs: a panel that is shown enters ---------- */
  // Does not handle tab selection. Listens to the hidden attribute of [role=tabpanel] inside
  // [data-motion-tabs]; a panel that goes from hidden to shown brings its children in. React Tabs keeps
  // every panel mounted and toggles hidden, so the attribute is enough (no childList fallback needed).
  const tabObserver = new MutationObserver((records) => {
    for (const r of records) {
      const panel = r.target;
      if (!(panel instanceof HTMLElement) || panel.getAttribute('role') !== 'tabpanel') continue;
      if (panel.hidden || !canAnimate() || !lib) continue;
      const g = lib.gsap;
      const inner = panel.firstElementChild;
      const targets = Array.from(inner && inner.children.length > 1 ? inner.children : panel.children);
      const cfg = levelOf(panel).tab;
      g.killTweensOf(targets);
      mark(
        g.from(targets, {
          opacity: 0,
          y: cfg.y,
          duration: cfg.dur,
          stagger: cfg.stagger,
          ease: EASE_OUT,
          clearProps: 'opacity,transform',
        }),
      );
      dust.zones();
    }
  });
  function observeTabs() {
    document.querySelectorAll('[data-motion-tabs] [role="tabpanel"]').forEach((p) => {
      tabObserver.observe(p, { attributes: true, attributeFilter: ['hidden'] });
    });
  }

  /* ---------- J6. Focus finishes an entering animation ---------- */
  function onFocusIn(event: FocusEvent) {
    const f = event.target;
    if (!(f instanceof Node)) return;
    enterTweens = enterTweens.filter((t) => t.progress() < 1);
    enterTweens.forEach((t) => {
      const hit = (t.targets() as unknown[]).some((el) => el instanceof Element && (el.contains(f) || f.contains(el)));
      if (hit) t.progress(1);
    });
  }

  /* ---------- J7. Line checker ---------- */
  // For tests: points along every [data-motion-draw]/[data-motion-flow] path (every 4 screen px, inside the
  // overflow clip of its ancestors) must not fall on a text line box (+4px) that shows above the line. Line
  // boxes come from a Range on the text node (not the block box as wide as its container). Text counts only when
  // its nearest opaque surface (or body) is an ancestor of the line's SVG: the line is drawn on that background,
  // so it passes behind the text. Text on another surface (a card above the plate, a sticky header) covers the
  // line. Returns the hits { line, text, x, y } for the current scroll position; must be empty.
  function surfaceOf(el: Element): Element {
    for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) if (hasOwnBg(e)) return e;
    return document.body;
  }
  function textRuns() {
    const runs: { el: Element; r: DOMRect }[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      const el = n.parentElement;
      if (!el || el.closest('svg, script, style, .ivn-visually-hidden')) continue;
      range.selectNodeContents(n);
      const rects = range.getClientRects();
      for (let i = 0; i < rects.length; i++) {
        const rc = rects[i];
        if (rc && rc.width > 1 && rc.height > 1) runs.push({ el, r: rc });
      }
    }
    return runs;
  }
  function checkLines(): MotionLineHit[] {
    const runs = textRuns();
    const bad: MotionLineHit[] = [];
    document.querySelectorAll<SVGPathElement>('path[data-motion-draw], path[data-motion-flow]').forEach((path) => {
      const svg = path.ownerSVGElement;
      if (!svg || getComputedStyle(svg).display === 'none') return;
      const m = path.getScreenCTM();
      if (!m) return;
      const total = path.getTotalLength();
      const r1 = svg.getBoundingClientRect();
      let clip = { left: r1.left, top: r1.top, right: r1.right, bottom: r1.bottom };
      for (let anc = svg.parentElement; anc && anc !== document.body; anc = anc.parentElement) {
        if (getComputedStyle(anc).overflow !== 'visible') {
          const r0 = anc.getBoundingClientRect();
          clip = {
            left: Math.max(clip.left, r0.left),
            top: Math.max(clip.top, r0.top),
            right: Math.min(clip.right, r0.right),
            bottom: Math.min(clip.bottom, r0.bottom),
          };
        }
      }
      const near = runs.filter((t) => surfaceOf(t.el).contains(svg));
      const steps = Math.max(2, Math.ceil((total * Math.abs(m.a || 1)) / 4));
      for (let i = 0; i <= steps; i++) {
        const p = path.getPointAtLength((total * i) / steps);
        const x = m.a * p.x + m.c * p.y + m.e;
        const y = m.b * p.x + m.d * p.y + m.f;
        if (x < clip.left || x > clip.right || y < clip.top || y > clip.bottom) continue;
        for (const t of near) {
          const r = t.r;
          if (x < r.left - 4 || x > r.right + 4 || y < r.top - 4 || y > r.bottom + 4) continue;
          bad.push({ line: path, text: t.el, x: Math.round(x), y: Math.round(y) });
          break;
        }
      }
    });
    return bad;
  }

  /* ---------- J8. Life cycle ---------- */
  function ensureLibrary() {
    if (lib || loading || !options.load || !wantsMotion()) return;
    loading = true;
    options
      .load()
      .then((loaded) => {
        loading = false;
        if (destroyed) return;
        lib = loaded;
        lib.gsap.registerPlugin(lib.ScrollTrigger);
        apply();
      })
      .catch(() => {
        // Library failed to load: the canvas stays still, content stays visible.
        loading = false;
      });
  }
  function apply() {
    if (destroyed) return;
    teardown();
    root.toggleAttribute('data-motion-paused', state.paused);
    if (mqForced.matches || mqPrint.matches || !document.body.hasAttribute('data-motion-dust')) dust.destroy();
    else dust.create();
    celestialHandoff();
    observeTabs();
    if (canAnimate()) {
      build();
      dust.start();
    } else {
      dust.still();
      ensureLibrary();
    }
    dust.zones();
  }
  function onTheme() {
    dust.theme();
    celestialHandoff();
  }
  function onResize() {
    dust.resize();
    if (dust.running()) dust.start();
  }
  function onScroll() {
    dust.scroll();
  }
  function onVisibility() {
    if (document.hidden) dust.still();
    else if (canAnimate()) dust.start();
    else dust.still();
  }
  // Theme and level change through attributes on <html>.
  const rootObserver = new MutationObserver((records) => {
    if (destroyed) return;
    const level = records.some((r) => r.attributeName === 'data-motion-level');
    if (records.some((r) => r.attributeName === 'data-theme')) onTheme();
    if (level) {
      dust.reseed();
      apply();
    }
  });

  readTokens();
  if (lib) lib.gsap.registerPlugin(lib.ScrollTrigger);
  observeTabs();
  apply();
  mqReduce.addEventListener('change', apply);
  mqForced.addEventListener('change', apply);
  mqPrint.addEventListener('change', apply);
  window.addEventListener('resize', onResize);
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  document.addEventListener('focusin', onFocusIn, true);
  rootObserver.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion-level'] });
  // Web fonts change text height: measure triggers and zones again once the fonts are ready, and again after every
  // later font load (fonts.ready can resolve before the page has asked for its fonts), and on window load.
  function onFonts() {
    if (destroyed) return;
    if (lib) lib.ScrollTrigger.refresh();
    dust.zones();
  }
  // Content added or removed by the page (a result, a message, a cloned template): the zones are collected again
  // at the next frame, so new text is never drawn over. Counters (their own textContent) and the canvas are ignored.
  let domFrame = 0;
  const domObserver = new MutationObserver((records) => {
    if (destroyed || domFrame || !dust.exists()) return;
    const relevant = records.some((rec) => {
      const el = rec.target instanceof Element ? rec.target : rec.target.parentElement;
      if (el && el.closest('[data-motion-count]')) return false;
      return !Array.from(rec.addedNodes).every((n) => n instanceof HTMLCanvasElement) || rec.removedNodes.length > 0;
    });
    if (!relevant) return;
    domFrame = requestAnimationFrame(() => {
      domFrame = 0;
      if (!destroyed) dust.zones();
    });
  });
  domObserver.observe(document.body, { childList: true, subtree: true });
  const fonts = document.fonts;
  if (fonts) {
    fonts.ready.then(onFonts);
    fonts.addEventListener('loadingdone', onFonts);
  }
  window.addEventListener('load', onFonts);

  /* ---------- J9. API (no UI) ---------- */
  return {
    pause() {
      state.paused = true;
      apply();
    },
    resume() {
      state.paused = false;
      apply();
    },
    refresh() {
      readTokens();
      apply();
    },
    state(): MotionState {
      return {
        level: levelName(root),
        paused: state.paused,
        animating: canAnimate(),
        dust: dust.exists(),
        particles: dust.count(),
      };
    },
    maxAlphaInZones: () => dust.maxAlphaInZones(),
    checkLines,
    destroy() {
      if (destroyed) return;
      teardown();
      destroyed = true;
      dust.destroy();
      root.removeAttribute('data-motion-active');
      root.removeAttribute('data-motion-paused');
      document
        .querySelectorAll('[data-motion-celestial]')
        .forEach((sec) => sec.removeAttribute('data-motion-celestial'));
      tabObserver.disconnect();
      domObserver.disconnect();
      if (domFrame) cancelAnimationFrame(domFrame);
      rootObserver.disconnect();
      mqReduce.removeEventListener('change', apply);
      mqForced.removeEventListener('change', apply);
      mqPrint.removeEventListener('change', apply);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('focusin', onFocusIn, true);
      window.removeEventListener('load', onFonts);
      if (fonts) fonts.removeEventListener('loadingdone', onFonts);
    },
  };
}
