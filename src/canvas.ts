/**
 * Canvas platform for Node: the real `@napi-rs/canvas` implementation.
 *
 * The browser build swaps this module for `browser/canvas.ts`, so everything in
 * `src/` keeps calling the same three names.
 */
export { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
