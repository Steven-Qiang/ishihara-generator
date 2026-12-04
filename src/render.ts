import type { Circle } from './types';
import { createCanvas } from '@napi-rs/canvas';

/**
 * Render settings.
 */
export interface RenderOptions {
  width: number;
  height: number;
  circles: Circle[];
  backgroundColor: string;
}

/**
 * Draw circles onto a canvas and encode it.
 * @param options plate size, circles and background
 * @returns PNG bytes
 */
export function renderPlate(options: RenderOptions): Buffer {
  const canvas = createCanvas(options.width, options.height);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = options.backgroundColor;
  ctx.fillRect(0, 0, options.width, options.height);

  for (const circle of options.circles) {
    ctx.beginPath();

    if (circle.sides && circle.sides >= 3) {
      const rotation = circle.rotation ?? 0;

      for (let i = 0; i < circle.sides; i++) {
        const angle = rotation + (i / circle.sides) * Math.PI * 2;
        const px = circle.x + Math.cos(angle) * circle.radius;
        const py = circle.y + Math.sin(angle) * circle.radius;

        if (i === 0) {
          ctx.moveTo(px, py);
        }
        else {
          ctx.lineTo(px, py);
        }
      }

      ctx.closePath();
    }
    else {
      ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
    }

    ctx.fillStyle = circle.color;
    ctx.fill();
  }

  return canvas.toBuffer('image/png');
}
