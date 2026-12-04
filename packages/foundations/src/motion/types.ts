// Motion: public types shared by the motion entry and the core Section prop. Types only,
// no runtime: the core entry imports this file for `Section motionLevel` without pulling in the motion engine.

/** Motion level: `calm` is the default, `cinematic` per page or per section. */
export type MotionLevel = 'calm' | 'cinematic';

/** Values of `data-motion-enter`: children enter in turn on load, on scroll, as table rows or as cards. */
export type MotionEnter = 'load' | 'scroll' | 'rows' | 'cards';

/** Values of `data-motion-hover`: `lift` for a link card, `underline` for a list link (CSS only). */
export type MotionHover = 'lift' | 'underline';

/** What the motion layer is doing now (`useMotion().state()`, `IVNMotion.state()`). */
export interface MotionState {
  /** Level of the page (`data-motion-level` on `<html>`, default `calm`). */
  level: MotionLevel;
  /** Paused through the API (`pause()`), not saved. */
  paused: boolean;
  /** Motion runs: the animation library is loaded, not paused, no reduced motion, forced colours or print. */
  animating: boolean;
  /** The dust canvas exists. */
  dust: boolean;
  /** Number of dust particles (0 without canvas). */
  particles: number;
}

/** One place where a line passes behind text (`checkLines()`, for tests). */
export interface MotionLineHit {
  line: Element;
  text: Element;
  x: number;
  y: number;
}

/** Programmatic control without UI. */
export interface MotionApi {
  /** Stops every automatic motion and returns content to its resting state. Not saved. */
  pause(): void;
  /** Builds the motion again after `pause()`. */
  resume(): void;
  /** Reads the tokens again and rebuilds (new content, route change). */
  refresh(): void;
  state(): MotionState;
}

/** Test checks: not for pages. */
export interface MotionTestApi {
  /** Largest canvas alpha (0-255) inside the box of any text or control on the page background. Must be 0. */
  maxAlphaInZones(): number | null;
  /** Points of animated lines that fall on a text line box drawn on the same surface. Must be empty. */
  checkLines(): MotionLineHit[];
}
