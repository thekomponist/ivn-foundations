/** Theme names. Night is the default. */
export const themes = ['night', 'marble'] as const;

/** One of the IVN themes, set with the `data-theme` attribute on `<html>` or on a section. */
export type Theme = (typeof themes)[number];

/** The theme used when no `data-theme` attribute is set. */
export const defaultTheme: Theme = 'night';
