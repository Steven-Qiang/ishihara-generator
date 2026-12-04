import type { Circle, LayoutContext } from '../types';
import { SpatialGrid } from '../grid';
import { isInTextMask, shapeAt } from './common';

/**
 * Random circles, kept only when they do not overlap.
 * @param context layout context
 * @param totalCircles target count
 * @returns circles placed on the plate
 */
export function classicLayout(context: LayoutContext, totalCircles: number): Circle[] {
  const circles: Circle[] = [];
  const grid = new SpatialGrid(context.maxRadius * 2);
  const maxDistance = Math.min(context.width, context.height) * 0.48;

  for (let i = 0; i < totalCircles; i++) {
    for (let attempt = 0; attempt < 100; attempt++) {
      const radius = context.random() * (context.maxRadius - context.minRadius) + context.minRadius;
      const angle = context.random() * Math.PI * 2;
      const distance = context.random() * (maxDistance - radius);
      const x = context.width * 0.5 + Math.cos(angle) * distance;
      const y = context.height * 0.5 + Math.sin(angle) * distance;
      const scaled = isInTextMask(context, x, y) ? radius * 1.1 : radius;
      const circle = shapeAt(context, x, y, scaled);

      if (!grid.overlaps(circle)) {
        circles.push(circle);
        grid.add(circle);
        break;
      }
    }
  }

  return circles;
}
