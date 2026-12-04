import type { Circle, LayoutContext } from '../types';
import { isInsidePlate, shapeAt } from './common';

/**
 * One circle per cell, jittered inside it.
 * @param context layout context
 * @param totalCircles target count
 * @returns circles placed on the plate
 */
export function gridLayout(context: LayoutContext, totalCircles: number): Circle[] {
  const circles: Circle[] = [];
  const aspect = context.width / context.height;
  const columns = Math.max(1, Math.round(Math.sqrt(totalCircles * aspect)));
  const rows = Math.max(1, Math.ceil(totalCircles / columns));
  const cellWidth = context.width / columns;
  const cellHeight = context.height / rows;

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = (column + 0.5) * cellWidth + (context.random() - 0.5) * cellWidth * 0.4;
      const y = (row + 0.5) * cellHeight + (context.random() - 0.5) * cellHeight * 0.4;
      const radius = Math.min(cellWidth, cellHeight) * 0.34 * (0.6 + context.random() * 0.4);

      if (isInsidePlate(context, x, y, radius)) {
        circles.push(shapeAt(context, x, y, radius));
      }
    }
  }

  return circles;
}
