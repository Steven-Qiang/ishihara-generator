import type { Circle, LayoutContext } from '../types';
import { isInsidePlate, shapeAt } from './common';

/**
 * Concentric rings of circles.
 * @param context layout context
 * @param totalCircles target count
 * @returns circles placed on the plate
 */
export function ringsLayout(context: LayoutContext, totalCircles: number): Circle[] {
  const circles: Circle[] = [];
  const maxDistance = Math.min(context.width, context.height) * 0.48;
  const spacing = Math.sqrt((Math.PI * maxDistance * maxDistance) / totalCircles);
  const ringCount = Math.max(1, Math.round(maxDistance / spacing));
  const ringStep = maxDistance / ringCount;

  for (let ring = 1; ring <= ringCount; ring++) {
    const distance = ring * ringStep;
    const count = Math.max(6, Math.round((Math.PI * 2 * distance) / spacing));
    const startAngle = context.random() * Math.PI * 2;

    for (let i = 0; i < count; i++) {
      const angle = startAngle + (i / count) * Math.PI * 2;
      const x = context.width * 0.5 + Math.cos(angle) * distance;
      const y = context.height * 0.5 + Math.sin(angle) * distance;
      const radius = ringStep * 0.42 * (0.8 + context.random() * 0.2);

      if (isInsidePlate(context, x, y, radius)) {
        circles.push(shapeAt(context, x, y, radius));
      }
    }
  }

  return circles;
}
