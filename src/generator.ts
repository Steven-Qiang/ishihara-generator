import type { Circle, IshiharaOptions, LayoutContext, PlateShape, PlateStyle, PlateTarget, SymbolShape } from './types';
import { writeFile } from 'node:fs/promises';
import { adjustSaturation } from './colors';
import { classicLayout } from './layouts/classic';
import { gradientLayout } from './layouts/gradient';
import { gridLayout } from './layouts/grid';
import { hexLayout } from './layouts/hex';
import { ringsLayout } from './layouts/rings';
import { stripesLayout } from './layouts/stripes';
import { PALETTES } from './palettes';
import { createRandom } from './random';
import { renderPlate } from './render';
import { renderPlateSvg } from './render-svg';
import { createTextMask } from './text-mask';

/**
 * Layout registry, keyed by style name.
 */
const LAYOUTS: Record<PlateStyle, (context: LayoutContext, totalCircles: number) => Circle[]> = {
  classic: classicLayout,
  grid: gridLayout,
  gradient: gradientLayout,
  hex: hexLayout,
  rings: ringsLayout,
  stripes: stripesLayout,
};

/**
 * Ishihara plate generator, wiring the mask, layout and render modules together.
 */
export class IshiharaGenerator {
  /**
   * Plate width.
   */
  private width: number;
  /**
   * Plate height.
   */
  private height: number;
  /**
   * Resolved text and palette settings.
   */
  private options: {
    text: string;
    symbol?: SymbolShape;
    tracing: boolean;
    image?: string;
    targets?: PlateTarget[];
    fontSize: number;
    fontPath?: string;
    backgroundColor: string;
    colors: {
      on: string[];
      off: string[];
    };
    style: PlateStyle;
    shape: PlateShape;
    invert: boolean;
    minRadius: number;
    maxRadius: number;
  };

  /**
   * Random source.
   */
  private random: () => number;
  /**
   * Circles placed by the last `generate` call.
   */
  private circles: Circle[] = [];

  /**
   * @param width plate width
   * @param height plate height
   * @param options generator options
   */
  constructor(width: number, height: number, options: IshiharaOptions = {}) {
    const palette = PALETTES[options.palette ?? 'classic'];

    this.width = width;
    this.height = height;
    this.options = {
      text: options.text ?? '74',
      symbol: options.symbol,
      tracing: options.tracing ?? false,
      image: options.image,
      targets: options.targets,
      fontSize: options.fontSize ?? Math.min(width, height) / 3,
      fontPath: options.fontPath,
      backgroundColor: options.backgroundColor ?? '#ffffff',
      colors: {
        on: adjustSaturation(options.colors?.on ?? palette.on, options.saturation ?? 1),
        off: adjustSaturation(options.colors?.off ?? palette.off, options.saturation ?? 1),
      },
      style: options.style ?? 'classic',
      shape: options.shape ?? 'dot',
      invert: options.invert ?? false,
      minRadius: options.minRadius ?? (width + height) / 500,
      maxRadius: options.maxRadius ?? (width + height) / 180,
    };
    this.random = createRandom(options.seed);
  }

  /**
   * Place circles on the plate.
   * @param totalCircles target count
   */
  async generate(totalCircles: number = 2000): Promise<void> {
    const textMask = await createTextMask({
      width: this.width,
      height: this.height,
      text: this.options.text,
      symbol: this.options.symbol,
      tracing: this.options.tracing,
      image: this.options.image,
      targets: this.options.targets,
      fontSize: this.options.fontSize,
      fontPath: this.options.fontPath,
    });

    const context: LayoutContext = {
      width: this.width,
      height: this.height,
      textMask,
      colors: this.options.colors,
      minRadius: this.options.minRadius,
      maxRadius: this.options.maxRadius,
      random: this.random,
      shape: this.options.shape,
      invert: this.options.invert,
      targetColors: this.options.targets?.map(target => target.color),
    };

    const layout = LAYOUTS[this.options.style];

    if (!layout) {
      throw new Error(`Unknown style: ${this.options.style}`);
    }

    this.circles = layout(context, totalCircles);
  }

  /**
   * Render the plate as SVG markup, without touching the disk.
   * @returns SVG document
   */
  toSvg(): string {
    return renderPlateSvg({
      width: this.width,
      height: this.height,
      circles: this.circles,
      backgroundColor: this.options.backgroundColor,
    });
  }

  /**
   * Render the plate to disk.
   * @param outputPath file to write
   */
  async save(outputPath: string): Promise<void> {
    const png = renderPlate({
      width: this.width,
      height: this.height,
      circles: this.circles,
      backgroundColor: this.options.backgroundColor,
    });

    await writeFile(outputPath, png);
  }
}
