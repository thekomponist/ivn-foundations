// @ivn/foundations/icons: Lucide icons copied from lucide-static
// 1.84.0 by a build script. Lucide is not a dependency. A separate entry point, so the main
// entry carries no icons; every icon is its own export (no generic <Icon name>), so bundles keep only
// the icons in use. CSS: @ivn/foundations/icon.css. Plain HTML: @ivn/foundations/icons/svg/<name>.svg.

export * from './icons.generated';
export type { IconProps, IconSize } from './create-icon';
