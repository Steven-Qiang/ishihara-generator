import type { SKRSContext2D } from '@napi-rs/canvas';
import type { SymbolShape } from './types';

/**
 * Trace a regular polygon centred on a point.
 * @param ctx canvas context
 * @param cx centre x coordinate
 * @param cy centre y coordinate
 * @param radius circumscribed radius
 * @param sides number of sides
 * @param rotation rotation in radians, 0 puts a vertex to the right
 */
function polygon(
  ctx: SKRSContext2D,
  cx: number,
  cy: number,
  radius: number,
  sides: number,
  rotation: number,
): void {
  for (let i = 0; i < sides; i++) {
    const angle = rotation + (i / sides) * Math.PI * 2;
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

/**
 * Trace a five-pointed star.
 * @param ctx canvas context
 * @param cx centre x coordinate
 * @param cy centre y coordinate
 * @param radius outer radius
 */
function star(ctx: SKRSContext2D, cx: number, cy: number, radius: number): void {
  for (let i = 0; i < 10; i++) {
    const pointRadius = i % 2 === 0 ? radius : radius * 0.4;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(angle) * pointRadius;
    const y = cy + Math.sin(angle) * pointRadius;

    if (i === 0) {
      ctx.moveTo(x, y);
    }
    else {
      ctx.lineTo(x, y);
    }
  }

  ctx.closePath();
}

/**
 * Trace a heart, sampled from its parametric form.
 * @param ctx canvas context
 * @param cx centre x coordinate
 * @param cy centre y coordinate
 * @param radius bounding radius
 */
function heart(ctx: SKRSContext2D, cx: number, cy: number, radius: number): void {
  const scale = radius / 17;
  const samples = 64;

  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const px = cx + x * scale;
    const py = cy - y * scale;

    if (i === 0) {
      ctx.moveTo(px, py);
    }
    else {
      ctx.lineTo(px, py);
    }
  }

  ctx.closePath();
}

/**
 * Trace a horizontal arrow pointing right.
 * @param ctx canvas context
 * @param cx centre x coordinate
 * @param cy centre y coordinate
 * @param radius bounding radius
 */
function arrow(ctx: SKRSContext2D, cx: number, cy: number, radius: number): void {
  const shaft = radius * 0.34;

  ctx.moveTo(cx - radius, cy - shaft);
  ctx.lineTo(cx + radius * 0.15, cy - shaft);
  ctx.lineTo(cx + radius * 0.15, cy - radius);
  ctx.lineTo(cx + radius, cy);
  ctx.lineTo(cx + radius * 0.15, cy + radius);
  ctx.lineTo(cx + radius * 0.15, cy + shaft);
  ctx.lineTo(cx - radius, cy + shaft);
  ctx.closePath();
}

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
  const up = -Math.PI / 2;

  ctx.beginPath();

  switch (shape) {
    case 'circle':
      ctx.arc(cx, cy, half, 0, Math.PI * 2);
      break;
    case 'ring':
      ctx.arc(cx, cy, half, 0, Math.PI * 2);
      ctx.arc(cx, cy, half * 0.55, 0, Math.PI * 2, true);
      break;
    case 'cross': {
      const arm = size * 0.18;
      ctx.rect(cx - arm, cy - half, arm * 2, size);
      ctx.rect(cx - half, cy - arm, size, arm * 2);
      break;
    }
    case 'triangle':
      polygon(ctx, cx, cy, half, 3, up);
      break;
    case 'square':
      polygon(ctx, cx, cy, half * 1.08, 4, Math.PI / 4);
      break;
    case 'diamond':
      polygon(ctx, cx, cy, half, 4, up);
      break;
    case 'pentagon':
      polygon(ctx, cx, cy, half, 5, up);
      break;
    case 'hexagon':
      polygon(ctx, cx, cy, half, 6, up);
      break;
    case 'star':
      star(ctx, cx, cy, half);
      break;
    case 'arrow':
      arrow(ctx, cx, cy, half);
      break;
    case 'heart':
      heart(ctx, cx, cy, half);
      break;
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
