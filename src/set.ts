import type { IshiharaOptions } from './types';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { IshiharaGenerator } from './generator';

/**
 * A whole test set: one plate per digit.
 */
export interface PlateSetOptions extends IshiharaOptions {
  /**
   * Plate width.
   */
  width?: number;
  /**
   * Plate height.
   */
  height?: number;
  /**
   * How many plates to write.
   */
  count?: number;
  /**
   * Characters cycled through, one per plate.
   */
  digits?: string;
  /**
   * Circles per plate.
   */
  circles?: number;
}

/**
 * Write a numbered set of plates, each one with a different digit.
 * @param outputDir directory to write into
 * @param options set size and plate settings
 * @returns paths written, in order
 */
export async function generatePlateSet(
  outputDir: string,
  options: PlateSetOptions = {},
): Promise<string[]> {
  const {
    count = 10,
    digits = '0123456789',
    width = 1024,
    height = 1024,
    circles,
    seed,
    text: _text,
    ...plateOptions
  } = options;

  await mkdir(outputDir, { recursive: true });

  const paths: string[] = [];

  for (let i = 0; i < count; i++) {
    const generator = new IshiharaGenerator(width, height, {
      ...plateOptions,
      text: digits[i % digits.length],
      seed: seed === undefined ? undefined : seed + i,
    });

    await generator.generate(circles ?? 2000);

    const path = join(outputDir, `plate-${String(i + 1).padStart(2, '0')}.png`);
    await generator.save(path);
    paths.push(path);
  }

  return paths;
}
