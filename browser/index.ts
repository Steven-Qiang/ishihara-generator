import type { Circle, IshiharaOptions, LayoutContext, PaletteName, PlateShape, PlateStyle, PlateTarget, SymbolShape } from '../src/types';
import { adjustSaturation, hueRing } from '../src/colors';
import { classicLayout } from '../src/layouts/classic';
import { gradientLayout } from '../src/layouts/gradient';
import { gridLayout } from '../src/layouts/grid';
import { hexLayout } from '../src/layouts/hex';
import { ringsLayout } from '../src/layouts/rings';
import { stripesLayout } from '../src/layouts/stripes';
import { PALETTES } from '../src/palettes';
import { createRandom } from '../src/random';
import { drawSymbol, drawTracingPath } from '../src/symbols';
import { createTextMask } from '../src/text-mask';

const LAYOUTS: Record<PlateStyle, (context: LayoutContext, totalCircles: number) => Circle[]> = {
  classic: classicLayout,
  grid: gridLayout,
  gradient: gradientLayout,
  hex: hexLayout,
  rings: ringsLayout,
  stripes: stripesLayout,
};

/**
 * Plate settings for the browser build.
 */
export interface BrowserPlateOptions extends IshiharaOptions {
  /**
   * Plate width.
   */
  width?: number;
  /**
   * Plate height.
   */
  height?: number;
  /**
   * How many circles to attempt.
   */
  circles?: number;
}

/**
 * Build the circles of a plate in the browser, running the same pipeline as the Node package.
 * @param options plate settings
 * @returns circles ready to draw on any 2D context
 */
export async function buildPlate(options: BrowserPlateOptions = {}): Promise<Circle[]> {
  const width = options.width ?? 512;
  const height = options.height ?? 512;
  const palette = PALETTES[options.palette ?? 'classic'];
  const textMask = await createTextMask({
    width,
    height,
    text: options.text ?? '74',
    symbol: options.symbol,
    tracing: options.tracing,
    image: options.image,
    targets: options.targets,
    fontSize: options.fontSize ?? Math.min(width, height) / 3,
  });

  const context: LayoutContext = {
    width,
    height,
    textMask,
    colors: {
      on: adjustSaturation(options.colors?.on ?? palette.on, options.saturation ?? 1),
      off: adjustSaturation(options.colors?.off ?? palette.off, options.saturation ?? 1),
    },
    minRadius: options.minRadius ?? (width + height) / 500,
    maxRadius: options.maxRadius ?? (width + height) / 180,
    random: createRandom(options.seed),
    shape: (options.shape ?? 'dot') as PlateShape,
    invert: options.invert ?? false,
    targetColors: options.targets?.map(target => target.color),
  };

  const layout = LAYOUTS[(options.style ?? 'classic') as PlateStyle];

  if (!layout) {
    throw new Error(`Unknown style: ${options.style}`);
  }

  return layout(context, options.circles ?? 2000);
}

export {
  adjustSaturation,
  classicLayout,
  drawSymbol,
  drawTracingPath,
  gradientLayout,
  gridLayout,
  hexLayout,
  hueRing,
  PALETTES,
  ringsLayout,
  stripesLayout,
};

export type { Circle, IshiharaOptions, PaletteName, PlateShape, PlateStyle, PlateTarget, SymbolShape };
