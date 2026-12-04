import type { Circle, LayoutContext } from '../types';
import { isInsidePlate, shapeAt } from './common';

/**
 * Hexagonal packing, denser than the square grid.
 * @param context layout context
 * @param totalCircles target count
 * @returns circles placed on the plate
 */
export function hexLayout(context: LayoutContext, totalCircles: number): Circle[] {
  const circles: Circle[] = [];
  const radius = Math.min(context.width, context.height) * 0.48;
  const step = Math.sqrt((Math.PI * radius * radius) / totalCircles) * 1.05;
  const rowHeight = step * 0.866;
  const rows = Math.ceil((radius * 2) / rowHeight);

  for (let row = 0; row <= rows; row++) {
    const y = context.height * 0.5 - radius + row * rowHeight;
    const offset = row % 2 === 0 ? 0 : step / 2;
    const columns = Math.ceil((radius * 2) / step) + 1;

    for (let column = 0; column <= columns; column++) {
      const x = context.width * 0.5 - radius + column * step + offset;
      const dotRadius = step * 0.46 * (0.75 + context.random() * 0.25);

      if (isInsidePlate(context, x, y, dotRadius)) {
        circles.push(shapeAt(context, x, y, dotRadius));
      }
    }
  }

  return circles;
}
