import type { Circle, LayoutContext } from '../types';
import { SpatialGrid } from '../grid';
import { isInTextMask, shapeAt } from './common';

/**
 * Circles shrink towards the rim, so the plate fades out.
 * @param context layout context
 * @param totalCircles target count
 * @returns circles placed on the plate
 */
export function gradientLayout(context: LayoutContext, totalCircles: number): Circle[] {
  const circles: Circle[] = [];
  const grid = new SpatialGrid(context.maxRadius * 2);
  const maxDistance = Math.min(context.width, context.height) * 0.48;

  for (let i = 0; i < totalCircles; i++) {
    for (let attempt = 0; attempt < 100; attempt++) {
      const angle = context.random() * Math.PI * 2;
      const distance = Math.sqrt(context.random()) * maxDistance;
      const x = context.width * 0.5 + Math.cos(angle) * distance;
      const y = context.height * 0.5 + Math.sin(angle) * distance;
      const scale = 1 - distance / maxDistance;
      const radius = context.minRadius + (context.maxRadius - context.minRadius) * scale;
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
