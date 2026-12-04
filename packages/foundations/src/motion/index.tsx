// @ivn/foundations/motion: the React layer of the motion engine.
// A separate entry point: the core entry and the components never import it. The animation
// library is loaded with import() only when motion may run (no reduced motion, forced colours, print or pause),
// and again later when the setting changes to no-preference. Client component ('use client' banner, tsup).

import { useEffect, useRef } from 'react';
import { createMotionEngine, type MotionEngine, type MotionLibrary } from './engine';
import type { MotionApi, MotionLevel, MotionState, MotionTestApi } from './types';

export type {
  MotionApi,
  MotionEnter,
  MotionHover,
  MotionLevel,
  MotionLineHit,
  MotionState,
  MotionTestApi,
} from './types';

async function loadLibrary(): Promise<MotionLibrary> {
  const [core, scroll] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
  return { gsap: core.gsap, ScrollTrigger: scroll.ScrollTrigger };
}

// One engine per page, whatever the number of MotionRoot mounts (Strict Mode mounts twice).
let engine: MotionEngine | null = null;
let users = 0;
function acquire() {
  users++;
  if (!engine) engine = createMotionEngine({ load: loadLibrary });
}
function release() {
  users = Math.max(0, users - 1);
  if (!users && engine) {
    engine.destroy();
    engine = null;
  }
}

export interface MotionRootProps {
  /** Level of the whole page (`data-motion-level` on `<html>`). Default `calm`. */
  level?: MotionLevel;
  /** The dust canvas (`data-motion-dust` on `<body>`). Default `false`. */
  dust?: boolean;
  /** When this value changes (for example the router pathname), the engine measures the page again. */
  refreshKey?: unknown;
}

/**
 * Starts the motion layer for the page: writes `data-motion-level` on `<html>` and `data-motion-dust` on `<body>`,
 * starts the engine on mount and removes everything (canvas, attributes, tweens, observers) on unmount. Renders
 * nothing. Use once per page.
 */
export function MotionRoot({ level = 'calm', dust = false, refreshKey }: MotionRootProps): null {
  // Attributes first: the engine reads them when it starts (effects run in order).
  useEffect(() => {
    document.documentElement.setAttribute('data-motion-level', level);
    const had = document.body.hasAttribute('data-motion-dust');
    document.body.toggleAttribute('data-motion-dust', dust);
    if (engine && had !== dust) engine.refresh();
  }, [level, dust]);

  useEffect(() => {
    acquire();
    return () => {
      release();
      if (!engine) {
        document.documentElement.removeAttribute('data-motion-level');
        document.body.removeAttribute('data-motion-dust');
      }
    };
  }, []);

  const firstKey = useRef(true);
  useEffect(() => {
    if (firstKey.current) {
      firstKey.current = false;
      return;
    }
    engine?.refresh();
  }, [refreshKey]);

  return null;
}

const idle = (): MotionState => ({
  level:
    typeof document !== 'undefined' && document.documentElement.getAttribute('data-motion-level') === 'cinematic'
      ? 'cinematic'
      : 'calm',
  paused: false,
  animating: false,
  dust: false,
  particles: 0,
});

/** The programmatic API of the page's motion engine, plus `__test` checks. Safe before MotionRoot mounts. */
export type UseMotion = MotionApi & { __test: MotionTestApi };

const api: UseMotion = {
  pause: () => engine?.pause(),
  resume: () => engine?.resume(),
  refresh: () => engine?.refresh(),
  state: () => (engine ? engine.state() : idle()),
  __test: {
    maxAlphaInZones: () => (engine ? engine.maxAlphaInZones() : null),
    checkLines: () => (engine ? engine.checkLines() : []),
  },
};

/**
 * Pause, resume or refresh the motion from code (no UI), for example while a modal dialog
 * is open. `state()` reports what runs. `__test` holds the zone and line checks for tests.
 */
export function useMotion(): UseMotion {
  return api;
}
