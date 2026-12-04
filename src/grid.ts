import type { Circle } from './types';

/**
 * Uniform grid indexing circles by cell, so overlap tests only touch nearby circles
 * instead of the whole set.
 */
export class SpatialGrid {
  /**
   * Cell side in pixels.
   */
  private size: number;
  /**
   * Circles per cell key.
   */
  private cells = new Map<string, Circle[]>();

  /**
   * @param size cell side, at least twice the largest radius
   */
  constructor(size: number) {
    this.size = Math.max(1, size);
  }

  /**
   * @param x x coordinate
   * @param y y coordinate
   * @returns cell key
   */
  private key(x: number, y: number): string {
    return `${Math.floor(x / this.size)},${Math.floor(y / this.size)}`;
  }

  /**
   * @param circle circle to index
   */
  add(circle: Circle): void {
    const key = this.key(circle.x, circle.y);
    const bucket = this.cells.get(key);

    if (bucket) {
      bucket.push(circle);
    }
    else {
      this.cells.set(key, [circle]);
    }
  }

  /**
   * @param candidate circle to test
   * @returns true when it overlaps a circle already indexed
   */
  overlaps(candidate: Circle): boolean {
    const cellX = Math.floor(candidate.x / this.size);
    const cellY = Math.floor(candidate.y / this.size);

    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const bucket = this.cells.get(`${cellX + dx},${cellY + dy}`);

        if (!bucket) {
          continue;
        }

        for (const circle of bucket) {
          const offsetX = circle.x - candidate.x;
          const offsetY = circle.y - candidate.y;

          if (Math.sqrt(offsetX * offsetX + offsetY * offsetY) < circle.radius + candidate.radius) {
            return true;
          }
        }
      }
    }

    return false;
  }
}
