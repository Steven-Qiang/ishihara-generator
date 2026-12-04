import type { SKRSContext2D } from '@napi-rs/canvas';
import type { SymbolShape } from './types';

/**
 * Draw one target centred on a point.
 * @param ctx canvas context
 * @param shape target to draw
 * @param cx centre x coordinate
 * @param cy centre y coordinate
 * @param size bounding box size
 */
export function drawSymbol(
  ctx: SKRSContext2D,
  shape: SymbolShape,
  cx: number,
  cy: number,
  size: number,
): void {
  const half = size / 2;

  ctx.beginPath();

  if (shape === 'circle') {
    ctx.arc(cx, cy, half, 0, Math.PI * 2);
  }
  else if (shape === 'cross') {
    const arm = size * 0.18;
    ctx.rect(cx - arm, cy - half, arm * 2, size);
    ctx.rect(cx - half, cy - arm, size, arm * 2);
  }
  else if (shape === 'triangle') {
    const side = half * 0.866;
    ctx.moveTo(cx, cy - half);
    ctx.lineTo(cx + side, cy + half * 0.5);
    ctx.lineTo(cx - side, cy + half * 0.5);
    ctx.closePath();
  }
  else if (shape === 'square') {
    ctx.rect(cx - half, cy - half, size, size);
  }
  else {
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? half : half * 0.4;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;

      if (i === 0) {
        ctx.moveTo(x, y);
      }
      else {
        ctx.lineTo(x, y);
      }
    }

    ctx.closePath();
  }

  ctx.fill();
}

/**
 * Draw the tracing path used by Ishihara's line plates: one curve across the disc.
 * @param ctx canvas context
 * @param width canvas width
 * @param height canvas height
 * @param thickness stroke width in pixels
 */
export function drawTracingPath(
  ctx: SKRSContext2D,
  width: number,
  height: number,
  thickness: number,
): void {
  ctx.lineWidth = thickness;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(width * 0.18, height * 0.5);
  ctx.bezierCurveTo(width * 0.32, height * 0.22, width * 0.5, height * 0.78, width * 0.66, height * 0.5);
  ctx.bezierCurveTo(width * 0.74, height * 0.36, width * 0.78, height * 0.42, width * 0.82, height * 0.5);
  ctx.stroke();
}
