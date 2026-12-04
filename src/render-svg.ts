import type { Circle } from './types';

/**
 * SVG render settings.
 */
export interface SvgOptions {
  width: number;
  height: number;
  circles: Circle[];
  backgroundColor: string;
}

/**
 * @param circle circle with polygon sides
 * @returns SVG polygon points attribute
 */
function polygonPoints(circle: Circle): string {
  const sides = circle.sides ?? 3;
  const rotation = circle.rotation ?? 0;
  const points: string[] = [];

  for (let i = 0; i < sides; i++) {
    const angle = rotation + (i / sides) * Math.PI * 2;
    const x = circle.x + Math.cos(angle) * circle.radius;
    const y = circle.y + Math.sin(angle) * circle.radius;
    points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }

  return points.join(' ');
}

/**
 * Render circles as an SVG document. Vector output scales without the pixel edges a bitmap keeps.
 * @param options plate size, circles and background
 * @returns SVG markup
 */
export function renderPlateSvg(options: SvgOptions): string {
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${options.width} ${options.height}" width="${options.width}" height="${options.height}">`,
    `  <rect width="${options.width}" height="${options.height}" fill="${options.backgroundColor}"/>`,
  ];

  for (const circle of options.circles) {
    if (circle.sides && circle.sides >= 3) {
      parts.push(`  <polygon points="${polygonPoints(circle)}" fill="${circle.color}"/>`);
    }
    else {
      parts.push(
        `  <circle cx="${circle.x.toFixed(2)}" cy="${circle.y.toFixed(2)}" r="${circle.radius.toFixed(2)}" fill="${circle.color}"/>`,
      );
    }
  }

  parts.push('</svg>');

  return parts.join('\n');
}
