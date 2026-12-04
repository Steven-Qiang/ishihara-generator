import type { Circle, LayoutContext } from '../types';
import { isInsidePlate, shapeAt } from './common';

/**
 * Staggered rows of touching circles, which read as stripes.
 * @param context layout context
 * @param totalCircles target count
 * @returns circles placed on the plate
 */
export function stripesLayout(context: LayoutContext, totalCircles: number): Circle[] {
  const circles: Circle[] = [];
  const radius = Math.min(context.width, context.height) * 0.48;
  const rowCount = Math.max(1, Math.round(Math.sqrt(totalCircles)));
  const rowHeight = (radius * 2) / rowCount;
  const dotRadius = rowHeight * 0.48;
  const step = dotRadius * 2;
  const columnCount = Math.ceil((radius * 2) / step) + 1;

  for (let row = 0; row <= rowCount; row++) {
    const y = context.height * 0.5 - radius + row * rowHeight;
    const offset = row % 2 === 0 ? 0 : step / 2;

    for (let column = 0; column <= columnCount; column++) {
      const x = context.width * 0.5 - radius + column * step + offset;

      if (isInsidePlate(context, x, y, dotRadius)) {
        circles.push(shapeAt(context, x, y, dotRadius));
      }
    }
  }

  return circles;
}
