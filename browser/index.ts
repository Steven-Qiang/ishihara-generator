import type { Circle, IshiharaOptions, PaletteName, PlateShape, PlateStyle, PlateTarget, SymbolShape } from '../src/types';
import { adjustSaturation, hueRing } from '../src/colors';
import { classicLayout } from '../src/layouts/classic';
import { gradientLayout } from '../src/layouts/gradient';
import { gridLayout } from '../src/layouts/grid';
import { hexLayout } from '../src/layouts/hex';
import { ringsLayout } from '../src/layouts/rings';
import { stripesLayout } from '../src/layouts/stripes';
import { PALETTES } from '../src/palettes';
import { buildCircles } from '../src/pipeline';
import { drawSymbol, drawTracingPath } from '../src/symbols';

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
  return buildCircles({
    ...options,
    width: options.width ?? 512,
    height: options.height ?? 512,
  });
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
