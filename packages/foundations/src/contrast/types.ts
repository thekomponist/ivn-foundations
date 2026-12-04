import type { Theme } from '../themes';

/** text = 4.5:1, signal = 3:1 (UI marks), decorative = no target (reported only). */
export type PairKind = 'text' | 'signal' | 'decorative';

/** One row of the contrast table. */
export interface ContrastPair {
  theme: Theme;
  group: string;
  /** Ink role as written in the spec, e.g. `surface.page.fg`. */
  ink: string;
  inkVar: string;
  /** Surface role as written in the spec, e.g. `surface.page.bg`. */
  surface: string;
  surfaceVar: string;
  target: number | null;
  kind: PairKind;
  /** Hex the spec expects. A difference is a warning, not a failure. */
  expectedInk: string | null;
  expectedSurface: string | null;
}

export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** Where a pair is measured: a chain of nested `data-theme` wrappers, outermost first. */
export interface ThemeContext {
  name: string;
  theme: Theme;
  chain: readonly Theme[];
}

export interface ResolvedPair {
  ink: Rgba | null;
  surface: Rgba | null;
  problem?: string;
}

/** Returns the colours a pair really gets in a context. */
export type Resolver = (pair: ContrastPair, context: ThemeContext) => ResolvedPair;

export interface PairResult {
  pair: ContrastPair;
  context: string;
  ink: string | null;
  surface: string | null;
  /** WCAG 2.x ratio, truncated to 2 decimals (2.999 -> 2.99). */
  ratio: number | null;
  pass: boolean;
  problem?: string;
}

export interface ContrastReport {
  ok: boolean;
  checked: number;
  failures: PairResult[];
  results: PairResult[];
  warnings: string[];
}

export interface CheckOptions {
  /** Pairs to check. Default: every pair in the contrast table. */
  pairs?: readonly ContrastPair[];
  /** Default: measure in the live DOM with getComputedStyle (needs a real browser). */
  resolver?: Resolver;
  /** Default: `defaultContexts`. */
  contexts?: readonly ThemeContext[];
}
