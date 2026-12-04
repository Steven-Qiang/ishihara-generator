/**
 * How circles are laid out on the plate.
 */
export type PlateStyle = 'classic' | 'grid' | 'gradient' | 'hex' | 'rings' | 'stripes';

/**
 * Built-in colour palettes.
 */
export type PaletteName = 'classic' | 'blue-yellow' | 'monochrome';

/**
 * Background tile shape.
 */
export type PlateShape = 'dot' | 'polygon';

/**
 * Geometric targets used by shape-based plate families.
 */
export type SymbolShape = 'circle' | 'cross' | 'triangle' | 'square' | 'star';

/**
 * One circle of the plate.
 */
export interface Circle {
  /**
   * Centre x coordinate.
   */
  x: number;
  /**
   * Centre y coordinate.
   */
  y: number;
  /**
   * Radius in pixels.
   */
  radius: number;
  /**
   * Fill colour as a CSS colour string.
   */
  color: string;
  /**
   * Polygon sides, omitted for a round dot.
   */
  sides?: number;
  /**
   * Polygon rotation in radians.
   */
  rotation?: number;
}

/**
 * Generator options.
 */
export interface IshiharaOptions {
  /**
   * Text drawn into the plate.
   */
  text?: string;
  /**
   * Geometric target, drawn instead of `text`.
   */
  symbol?: SymbolShape;
  /**
   * Draw a tracing path instead of a text or symbol target.
   */
  tracing?: boolean;
  /**
   * Font size in pixels.
   */
  fontSize?: number;
  /**
   * Font file registered as `CustomFont`.
   */
  fontPath?: string;
  /**
   * Canvas background as a CSS colour string.
   */
  backgroundColor?: string;
  /**
   * Named palette, ignored when `colors` is set.
   */
  palette?: PaletteName;
  /**
   * Palettes: `on` for circles inside the text, `off` for every other circle.
   */
  colors?: {
    on?: string[];
    off?: string[];
  };
  /**
   * Circle layout.
   */
  style?: PlateStyle;
  /**
   * Background tile shape.
   */
  shape?: PlateShape;
  /**
   * Scale on the palette saturation, 0-1, for graded difficulty.
   */
  saturation?: number;
  /**
   * Swap the palettes, so the figure is visible only to a colour deficiency.
   */
  invert?: boolean;
  /**
   * Smallest circle radius.
   */
  minRadius?: number;
  /**
   * Largest circle radius.
   */
  maxRadius?: number;
  /**
   * Fixed seed, so the same plate can be produced again.
   */
  seed?: number;
}

/**
 * Everything a layout needs to place circles.
 */
export interface LayoutContext {
  width: number;
  height: number;
  textMask: Uint8Array;
  colors: {
    on: string[];
    off: string[];
  };
  minRadius: number;
  maxRadius: number;
  random: () => number;
  shape: PlateShape;
  invert: boolean;
}
