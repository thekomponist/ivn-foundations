import { contrastPairs } from './pairs.generated';
import { contrastRatio, parseColor, toHex } from './color';
import type { CheckOptions, ContrastPair, ContrastReport, PairResult, Resolver, ThemeContext } from './types';
import type { Theme } from '../themes';

/**
 * Where pairs are measured by default. Night is checked as the page default (no attribute),
 * with the attribute, and nested inside Marble; Marble on its own and nested inside Night.
 * Assumes the host page sets no data-theme on <html> (the check page does not).
 */
export const defaultContexts: readonly ThemeContext[] = [
  { name: 'night (default, no attribute)', theme: 'night', chain: [] },
  { name: 'night', theme: 'night', chain: ['night'] },
  { name: 'night inside marble', theme: 'night', chain: ['marble', 'night'] },
  { name: 'marble', theme: 'marble', chain: ['marble'] },
  { name: 'marble inside night', theme: 'marble', chain: ['night', 'marble'] },
];

/**
 * Measure colours from the real CSS cascade: each pair is painted in hidden probe elements
 * (`background-color: var(surface)` with a child `color: var(ink)`) inside the context's
 * nested data-theme wrappers, then read back with getComputedStyle. Needs a real browser;
 * jsdom does not resolve var().
 */
export function createDomResolver(doc: Document = document): Resolver {
  const view = doc.defaultView;
  if (!view) throw new Error('createDomResolver: document has no window');
  const mounts = new Map<string, { surface: HTMLElement; ink: HTMLElement }>();
  const host = doc.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.setAttribute('data-ivn-contrast-probe', '');
  host.style.cssText = 'position:absolute;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;';
  doc.body.appendChild(host);

  function mount(context: ThemeContext) {
    const key = context.chain.join('>');
    const existing = mounts.get(key);
    if (existing) return existing;
    let parent: HTMLElement = host;
    for (const theme of context.chain) {
      const wrap = doc.createElement('div');
      wrap.setAttribute('data-theme', theme);
      parent.appendChild(wrap);
      parent = wrap;
    }
    const surface = doc.createElement('div');
    const ink = doc.createElement('span');
    ink.textContent = 'Aa';
    surface.appendChild(ink);
    parent.appendChild(surface);
    const created = { surface, ink };
    mounts.set(key, created);
    return created;
  }

  return (pair, context) => {
    const { surface, ink } = mount(context);
    const vars = view.getComputedStyle(surface);
    const missing = [pair.inkVar, pair.surfaceVar].filter((v) => vars.getPropertyValue(v).trim() === '');
    if (missing.length) return { ink: null, surface: null, problem: `undefined variable ${missing.join(', ')}` };
    surface.style.backgroundColor = `var(${pair.surfaceVar})`;
    ink.style.color = `var(${pair.inkVar})`;
    return {
      surface: parseColor(view.getComputedStyle(surface).backgroundColor),
      ink: parseColor(view.getComputedStyle(ink).color),
    };
  };
}

/**
 * Resolve from fixed values per theme ({ night: { '--color-x': '#RRGGBB' } }).
 * No cascade: for unit tests and quick JSON checks only. Use the DOM resolver for real pages.
 */
export function createStaticResolver(values: Record<Theme, Record<string, string>>): Resolver {
  return (pair, context) => {
    const map = values[context.theme];
    const ink = map[pair.inkVar];
    const surface = map[pair.surfaceVar];
    if (!ink || !surface) return { ink: null, surface: null, problem: 'undefined variable' };
    return { ink: parseColor(ink), surface: parseColor(surface) };
  };
}

function measure(pair: ContrastPair, context: ThemeContext, resolver: Resolver): PairResult {
  const got = resolver(pair, context);
  const base = { pair, context: context.name, ink: null, surface: null, ratio: null, pass: false };
  if (got.problem) return { ...base, problem: got.problem };
  if (!got.ink || !got.surface) return { ...base, problem: 'colour could not be read' };
  if (got.ink.a < 1 || got.surface.a < 1) {
    return { ...base, problem: 'colour is not opaque, contrast cannot be measured' };
  }
  const ratio = contrastRatio(got.ink, got.surface);
  const pass = pair.target === null ? true : ratio >= pair.target;
  return { pair, context: context.name, ink: toHex(got.ink), surface: toHex(got.surface), ratio, pass };
}

function run(kind: ContrastPair['kind'], options: CheckOptions = {}): ContrastReport {
  const pairs = (options.pairs ?? contrastPairs).filter((p) => p.kind === kind);
  const contexts = options.contexts ?? defaultContexts;
  const resolver = options.resolver ?? createDomResolver();
  const results: PairResult[] = [];
  const warnings: string[] = [];
  for (const pair of pairs) {
    for (const context of contexts.filter((c) => c.theme === pair.theme)) {
      const r = measure(pair, context, resolver);
      results.push(r);
      if (r.ink && pair.expectedInk && r.ink !== pair.expectedInk) {
        warnings.push(`${context.name}: ${pair.ink} is ${r.ink}, the contrast table says ${pair.expectedInk}`);
      }
      if (r.surface && pair.expectedSurface && r.surface !== pair.expectedSurface) {
        warnings.push(
          `${context.name}: ${pair.surface} is ${r.surface}, the contrast table says ${pair.expectedSurface}`,
        );
      }
    }
  }
  if (pairs.length && results.length === 0) warnings.push('no context matched the theme of any pair');
  const failures = results.filter((r) => !r.pass);
  return {
    ok: failures.length === 0 && results.length > 0,
    checked: results.length,
    failures,
    results,
    warnings: [...new Set(warnings)],
  };
}

/** Text pairs (target 4.5:1) from the contrast table, measured in both themes. */
export function checkLegibility(options?: CheckOptions): ContrastReport {
  return run('text', options);
}

/** UI mark pairs (target 3:1): input borders, fills, focus ring, status fills, chart series. */
export function checkSignals(options?: CheckOptions): ContrastReport {
  return run('signal', options);
}

/** Decorative pairs (no target). Ratios are information only; fails only if a colour cannot be read. */
export function reportDecorative(options?: CheckOptions): ContrastReport {
  return run('decorative', options);
}
