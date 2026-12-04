export {
  checkLegibility,
  checkSignals,
  reportDecorative,
  createDomResolver,
  createStaticResolver,
  defaultContexts,
} from './check';
export { contrastRatio, parseColor, relativeLuminance, toHex } from './color';
export { contrastPairs } from './pairs.generated';
export type {
  CheckOptions,
  ContrastPair,
  ContrastReport,
  PairKind,
  PairResult,
  ResolvedPair,
  Resolver,
  Rgba,
  ThemeContext,
} from './types';
