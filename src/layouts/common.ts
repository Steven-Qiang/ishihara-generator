import type { Circle, LayoutContext } from '../types';

/**
 * @param context layout context
 * @param x x coordinate
 * @param y y coordinate
 * @returns true when the point falls on the text
 */
export function isInTextMask(context: LayoutContext, x: number, y: number): boolean {
  const pixelX = Math.floor(x);
  const pixelY = Math.floor(y);

  if (pixelX < 0 || pixelX >= context.width || pixelY < 0 || pixelY >= context.height) {
    return false;
  }

  return context.textMask[pixelY * context.width + pixelX] === 1;
}

/**
 * @param context layout context
 * @param x x coordinate
 * @param y y coordinate
 * @param radius radius to keep inside the plate
 * @returns true when the shape stays inside the plate disc
 */
export function isInsidePlate(context: LayoutContext, x: number, y: number, radius: number): boolean {
  const dx = x - context.width * 0.5;
  const dy = y - context.height * 0.5;
  const limit = Math.min(context.width, context.height) * 0.48 - radius;
  return Math.sqrt(dx * dx + dy * dy) <= limit;
}

/**
 * Build one background tile, round or polygonal, coloured by the palette its centre falls into.
 * @param context layout context
 * @param x x coordinate
 * @param y y coordinate
 * @param radius radius
 * @returns tile ready for rendering
 */
export function shapeAt(context: LayoutContext, x: number, y: number, radius: number): Circle {
  const pixelX = Math.floor(x);
  const pixelY = Math.floor(y);
  const inside = pixelX >= 0 && pixelX < context.width && pixelY >= 0 && pixelY < context.height;
  const index = inside ? context.textMask[pixelY * context.width + pixelX] : 0;
  const onTarget = index > 0;
  const useOn = context.invert ? !onTarget : onTarget;
  const custom = index > 0 ? context.targetColors?.[index - 1] : undefined;
  const palette = useOn ? context.colors.on : context.colors.off;
  const color = custom ?? palette[Math.floor(context.random() * palette.length)];

  if (context.shape === 'polygon') {
    return {
      x,
      y,
      radius,
      color,
      sides: 3 + Math.floor(context.random() * 4),
      rotation: context.random() * Math.PI * 2,
    };
  }

  return { x, y, radius, color };
}
