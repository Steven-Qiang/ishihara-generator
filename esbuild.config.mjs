import { copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'esbuild';

/**
 * Point `./canvas` inside src/ at the browser implementation.
 * @returns esbuild plugin
 */
function browserCanvas() {
  return {
    name: 'browser-canvas',
    setup(build) {
      build.onResolve({ filter: /^\.\/canvas$/ }, (args) => {
        if (args.importer.includes(resolve('src'))) {
          return { path: resolve('browser/canvas.ts') };
        }

        return null;
      });
    },
  };
}

const shared = {
  entryPoints: ['browser/index.ts'],
  bundle: true,
  target: 'es2020',
  plugins: [browserCanvas()],
};

/**
 * Classic script tag: exposes `window.Ishihara`.
 */
await build({
  ...shared,
  format: 'iife',
  globalName: 'Ishihara',
  outfile: 'dist/browser.js',
});

/**
 * ES module, for bundlers and `import` in the browser.
 */
await build({
  ...shared,
  format: 'esm',
  outfile: 'dist/browser.mjs',
});

/**
 * Type declarations for the two bundles above.
 */
await copyFile(resolve('browser/index.d.ts'), resolve('dist/browser.d.ts'));

// The live demo is served from docs/, so it needs a copy it can load offline.
await copyFile(resolve('dist/browser.js'), resolve('docs/ishihara-generator.js'));
