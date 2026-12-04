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
  outfile: 'docs/ishihara-generator.js',
});

/**
 * ES module, for bundlers and `import` in the browser.
 */
await build({
  ...shared,
  format: 'esm',
  outfile: 'docs/ishihara-generator.mjs',
});
