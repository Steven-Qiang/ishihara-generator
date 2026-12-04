import type { Circle, IshiharaOptions, LayoutContext, PlateStyle } from './types';
import { adjustSaturation } from './colors';
import { classicLayout } from './layouts/classic';
import { gradientLayout } from './layouts/gradient';
import { gridLayout } from './layouts/grid';
import { hexLayout } from './layouts/hex';
import { ringsLayout } from './layouts/rings';
import { stripesLayout } from './layouts/stripes';
import { PALETTES } from './palettes';
import { createRandom } from './random';
import { createTextMask } from './text-mask';

/**
 * Layout registry, keyed by style name.
 */
export const LAYOUTS: Record<PlateStyle, (context: LayoutContext, totalCircles: number) => Circle[]> = {
  classic: classicLayout,
  grid: gridLayout,
  gradient: gradientLayout,
  hex: hexLayout,
  rings: ringsLayout,
  stripes: stripesLayout,
};

/**
 * Plate request: canvas size plus the usual options.
 */
export interface PlateRequest extends IshiharaOptions {
  /**
   * Plate width.
   */
  width: number;
  /**
   * Plate height.
   */
  height: number;
  /**
   * How many circles to attempt.
   */
  circles?: number;
}

/**
 * Resolve the options, rasterise the target and run the chosen layout.
 *
 * Both the Node generator and the browser bundle call this, so the mask, palette,
 * colour and layout pipeline has a single implementation.
 * @param request canvas size and plate options
 * @returns circles ready to draw or encode
 */
export async function buildCircles(request: PlateRequest): Promise<Circle[]> {
  const { width, height } = request;
  const palette = PALETTES[request.palette ?? 'classic'];
  const textMask = await createTextMask({
    width,
    height,
    text: request.text ?? '74',
    symbol: request.symbol,
    tracing: request.tracing,
    image: request.image,
    targets: request.targets,
    fontSize: request.fontSize ?? Math.min(width, height) / 3,
    fontPath: request.fontPath,
  });

  const context: LayoutContext = {
    width,
    height,
    textMask,
    colors: {
      on: adjustSaturation(request.colors?.on ?? palette.on, request.saturation ?? 1),
      off: adjustSaturation(request.colors?.off ?? palette.off, request.saturation ?? 1),
    },
    minRadius: request.minRadius ?? (width + height) / 500,
    maxRadius: request.maxRadius ?? (width + height) / 180,
    random: createRandom(request.seed),
    shape: request.shape ?? 'dot',
    invert: request.invert ?? false,
    targetColors: request.targets?.map(target => target.color),
  };

  const layout = LAYOUTS[request.style ?? 'classic'];

  if (!layout) {
    throw new Error(`Unknown style: ${request.style}`);
  }

  return layout(context, request.circles ?? 2000);
}
