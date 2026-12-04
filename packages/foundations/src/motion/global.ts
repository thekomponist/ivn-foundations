// dist/motion.global.js: the motion engine for plain HTML pages.
// The animation library is not bundled (licence notice intact). Two ways to give it:
//   1. One tag: the engine loads the unchanged vendor files itself, gsap.min.js then
//      ScrollTrigger.min.js, only when motion may run (no reduced motion, forced colours or print), and again later
//      when the setting changes to no-preference. With reduced motion nothing is downloaded.
//        <script src=".../motion.global.js" data-vendor=".../vendor/gsap/" defer></script>
//   2. Three tags (v0.1, still supported): the page loads the library first, all three with defer.
//        <script src=".../vendor/gsap/gsap.min.js" defer></script>
//        <script src=".../vendor/gsap/ScrollTrigger.min.js" defer></script>
//        <script src=".../motion.global.js" defer></script>
// Without the library the engine still makes the still dust canvas and throws no error.
// window.IVNMotion = { pause, resume, refresh, state, maxAlphaInZones, checkLines } (no UI).

import { createMotionEngine, type MotionLibrary } from './engine';

type MotionWindow = Window & {
  gsap?: MotionLibrary['gsap'];
  ScrollTrigger?: MotionLibrary['ScrollTrigger'];
  IVNMotion?: unknown;
};

// Read while this script runs (currentScript is null later, in DOMContentLoaded).
const self = document.currentScript;
const vendorAttr = self ? self.getAttribute('data-vendor') : null;

function addScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => {
      s.remove();
      reject(new Error(`motion.global.js: could not load ${src}`));
    };
    document.head.appendChild(s);
  });
}

function vendorLoader(folder: string): () => Promise<MotionLibrary> {
  const base = new URL(folder.endsWith('/') ? folder : `${folder}/`, document.baseURI);
  return () => {
    const w = window as MotionWindow;
    // Both inserted at once with async=false: they download in parallel and run in order.
    const core = w.gsap ? Promise.resolve() : addScript(new URL('gsap.min.js', base).href);
    const scroll = w.ScrollTrigger ? Promise.resolve() : addScript(new URL('ScrollTrigger.min.js', base).href);
    return Promise.all([core, scroll]).then(() => {
      if (!w.gsap || !w.ScrollTrigger) throw new Error('motion.global.js: the library did not define gsap');
      return { gsap: w.gsap, ScrollTrigger: w.ScrollTrigger };
    });
  };
}

function start() {
  const w = window as MotionWindow;
  if (w.IVNMotion) return;
  const library = w.gsap && w.ScrollTrigger ? { gsap: w.gsap, ScrollTrigger: w.ScrollTrigger } : null;
  const load = !library && vendorAttr ? vendorLoader(vendorAttr) : undefined;
  const engine = createMotionEngine({ library, load });
  w.IVNMotion = {
    pause: engine.pause,
    resume: engine.resume,
    refresh: engine.refresh,
    state: engine.state,
    maxAlphaInZones: engine.maxAlphaInZones,
    checkLines: engine.checkLines,
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
