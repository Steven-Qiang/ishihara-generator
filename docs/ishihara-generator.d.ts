/**
 * Type declarations for the browser bundle. Kept self-contained so the published package does not
 * have to ship the src/ tree.
 */

/**
 * Background tile shape.
 */
export type PlateShape = 'dot' | 'polygon';

/**
 * How circles are laid out on the plate.
 */
export type PlateStyle = 'classic' | 'grid' | 'gradient' | 'hex' | 'rings' | 'stripes';

/**
 * Built-in colour palettes.
 */
export type PaletteName = 'classic' | 'blue-yellow' | 'monochrome' | 'd15';

/**
 * Geometric targets used by shape-based plate families.
 */
export type SymbolShape = 'circle' | 'cross' | 'triangle' | 'square' | 'pentagon' | 'hexagon' | 'diamond' | 'star' | 'ring' | 'arrow' | 'heart';

/**
 * One circle of the plate.
 */
export interface Circle {
  x: number;
  y: number;
  radius: number;
  color: string;
  sides?: number;
  rotation?: number;
}

/**
 * One element drawn into the mask.
 */
export interface PlateTarget {
  text?: string;
  symbol?: SymbolShape;
  image?: string;
  x?: number;
  y?: number;
  size?: number;
  rotation?: number;
  color?: string;
}

/**
 * Plate settings shared by the Node and browser entries.
 */
export interface IshiharaOptions {
  text?: string;
  symbol?: SymbolShape;
  tracing?: boolean;
  image?: string;
  targets?: PlateTarget[];
  fontSize?: number;
  backgroundColor?: string;
  palette?: PaletteName;
  colors?: {
    on?: string[];
    off?: string[];
  };
  style?: PlateStyle;
  shape?: PlateShape;
  invert?: boolean;
  saturation?: number;
  minRadius?: number;
  maxRadius?: number;
  seed?: number;
}

/**
 * Plate settings for the browser build.
 */
export interface BrowserPlateOptions extends IshiharaOptions {
  width?: number;
  height?: number;
  circles?: number;
}

/**
 * Build the circles of a plate, the same pipeline the Node package runs.
 * @param options plate settings
 * @returns circles ready to draw on any 2D context
 */
export function buildPlate(options?: BrowserPlateOptions): Promise<Circle[]>;

/**
 * Built-in palettes.
 */
export const PALETTES: Record<PaletteName, { on: string[]; off: string[] }>;

/**
 * @param colors palette to adjust
 * @param factor 1 keeps colours as they are, 0 turns them grey
 * @returns adjusted palette
 */
export function adjustSaturation(colors: string[], factor: number): string[];

/**
 * @param count colours on the ring
 * @param saturation saturation 0-1
 * @param lightness lightness 0-1
 * @returns colours as `#rrggbb`, in hue order
 */
export function hueRing(count: number, saturation?: number, lightness?: number): string[];

/**
 * @param context layout context
 * @param totalCircles target count
 * @returns circles placed on the plate
 */
export function classicLayout(context: unknown, totalCircles: number): Circle[];
export function gridLayout(context: unknown, totalCircles: number): Circle[];
export function gradientLayout(context: unknown, totalCircles: number): Circle[];
export function hexLayout(context: unknown, totalCircles: number): Circle[];
export function ringsLayout(context: unknown, totalCircles: number): Circle[];
export function stripesLayout(context: unknown, totalCircles: number): Circle[];

/**
 * @param ctx canvas context
 * @param shape target to draw
 * @param cx centre x coordinate
 * @param cy centre y coordinate
 * @param size bounding box size
 */
export function drawSymbol(ctx: CanvasRenderingContext2D, shape: SymbolShape, cx: number, cy: number, size: number): void;

/**
 * @param ctx canvas context
 * @param width canvas width
 * @param height canvas height
 * @param thickness stroke width in pixels
 */
export function drawTracingPath(ctx: CanvasRenderingContext2D, width: number, height: number, thickness: number): void;
