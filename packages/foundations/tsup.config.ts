import path from 'node:path';
import { defineConfig, type Options } from 'tsup';

type Plugin = NonNullable<Options['esbuildPlugins']>[number];

// Output files that other entries import instead of bundling a copy:
//   src/theme/index.ts  -> dist/theme.{js,cjs}   (one theme runtime per page: shared listeners and state)
//   src/react/client.tsx -> dist/client.{js,cjs} (keeps its 'use client' banner: Next.js needs the
//                                                 directive at the top of the file that holds hooks)
const SHARED: Record<string, string> = {
  [path.resolve('src/theme/index.ts')]: 'theme',
  [path.resolve('src/react/client.tsx')]: 'client',
};

function sharedEntries(own: string): Plugin {
  return {
    name: 'ivn-shared-entries',
    setup(build) {
      const ext = build.initialOptions.format === 'cjs' ? '.cjs' : '.js';
      build.onResolve({ filter: /^\.{1,2}\// }, (args) => {
        const base = path.resolve(args.resolveDir, args.path);
        for (const candidate of [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts')]) {
          const name = SHARED[candidate];
          if (name && name !== own) return { path: `./${name}${ext}`, external: true };
        }
        return undefined;
      });
    },
  };
}

const lib = (entry: Record<string, string>, own: string, extra: Options = {}): Options => ({
  entry,
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: false,
  clean: false, // the release build empties dist first
  target: 'es2022',
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  esbuildPlugins: [sharedEntries(own)],
  ...extra,
});

export default defineConfig([
  lib({ index: 'src/index.ts', contrast: 'src/contrast/index.ts' }, 'index'),
  // Minified, so themeBootScript (the source text of bootTheme) is small.
  lib({ theme: 'src/theme/index.ts' }, 'theme', { minify: true }),
  lib({ client: 'src/react/client.tsx' }, 'client', { banner: { js: "'use client';" } }),
  // icons in their own entry, without 'use client' (plain <svg>, server-safe). Not minified, so every
  // icon stays a separate /* @__PURE__ */ export that bundlers drop when unused.
  lib({ icons: 'src/icons/index.ts' }, 'icons'),
  // the motion layer in its own entry. The animation library (a dependency) stays external
  // and is loaded with import() only when motion may run. 'use client': MotionRoot uses effects.
  lib({ motion: 'src/motion/index.tsx' }, 'motion', {
    banner: { js: "'use client';" },
    external: ['react', 'react-dom', 'react/jsx-runtime', 'gsap'],
  }),
  {
    // Browser global for plain HTML pages.
    entry: { 'contrast.global': 'src/contrast/index.ts' },
    format: ['iife'],
    globalName: 'IVNContrast',
    dts: false,
    clean: false,
    minify: true,
    target: 'es2020',
    outExtension: () => ({ js: '.js' }),
  },
  {
    // plain HTML: the motion engine as window.IVNMotion. The animation library is not bundled: the page loads
    // the unchanged vendor/gsap/*.min.js files first (copied by the release build).
    entry: { 'motion.global': 'src/motion/global.ts' },
    format: ['iife'],
    dts: false,
    clean: false,
    minify: true,
    target: 'es2020',
    outExtension: () => ({ js: '.js' }),
  },
  {
    // Plain HTML: boot + theme switch in one blocking script (first in <head>).
    entry: { 'theme.global': 'src/theme/global.ts' },
    format: ['iife'],
    dts: false,
    clean: false,
    minify: true,
    target: 'es2020',
    outExtension: () => ({ js: '.js' }),
  },
]);
