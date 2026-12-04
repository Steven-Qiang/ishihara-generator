/**
 * Canvas platform for the browser: the DOM equivalents of `src/canvas.ts`.
 *
 * esbuild points `./canvas` here when it builds the web bundle.
 */

/**
 * Create an offscreen canvas.
 * @param width canvas width
 * @param height canvas height
 * @returns detached canvas element
 */
export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/**
 * Load an image through the browser.
 * @param source URL or data URI
 * @returns decoded image
 */
export async function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load image: ${source}`));
    image.src = source;
  });
}

/**
 * Browser stand-in for the Fontconfig registry. Custom fonts are already available to a
 * document, so registering one has nothing to do here.
 */
export const GlobalFonts = {
  /**
   * @param path font file, ignored
   * @param family font family, ignored
   */
  registerFromPath(path: string, family: string): void {
    void path;
    void family;
  },
};
