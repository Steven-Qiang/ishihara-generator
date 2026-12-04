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
  const onText = isInTextMask(context, x, y);
  const useOn = context.invert ? !onText : onText;
  const palette = useOn ? context.colors.on : context.colors.off;
  const color = palette[Math.floor(context.random() * palette.length)];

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

/**
 * @param circles circles already placed
 * @param candidate circle to test
 * @returns true when the candidate overlaps one of them
 */
export function overlaps(circles: Circle[], candidate: Circle): boolean {
  return circles.some((circle) => {
    const dx = circle.x - candidate.x;
    const dy = circle.y - candidate.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < circle.radius + candidate.radius;
  });
}
