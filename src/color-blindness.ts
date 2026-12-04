import { writeFile } from 'node:fs/promises';
import { createCanvas, loadImage } from '@napi-rs/canvas';

/**
 * Colour vision deficiency to simulate.
 */
export type ColorBlindnessType = 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

/**
 * Machado et al. (2009) matrices, applied in linear sRGB.
 */
const MATRICES: Record<ColorBlindnessType, number[][]> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.011820, 0.042940, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.303900],
  ],
  achromatopsia: [
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
  ],
};

/**
 * @param value channel value
 * @returns value clamped to the byte range
 */
function clamp(value: number): number {
  if (value < 0) {
    return 0;
  }

  if (value > 255) {
    return 255;
  }

  return Math.round(value);
}

/**
 * Render an image the way a given colour vision deficiency sees it.
 * @param inputPath image to read
 * @param outputPath file to write
 * @param type deficiency to simulate
 */
export async function simulateColorBlindness(
  inputPath: string,
  outputPath: string,
  type: ColorBlindnessType,
): Promise<void> {
  const image = await loadImage(inputPath);
  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);

  const imageData = ctx.getImageData(0, 0, image.width, image.height);
  const { data } = imageData;
  const matrix = MATRICES[type];

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    data[i] = clamp(matrix[0][0] * r + matrix[0][1] * g + matrix[0][2] * b);
    data[i + 1] = clamp(matrix[1][0] * r + matrix[1][1] * g + matrix[1][2] * b);
    data[i + 2] = clamp(matrix[2][0] * r + matrix[2][1] * g + matrix[2][2] * b);
  }

  ctx.putImageData(imageData, 0, 0);
  await writeFile(outputPath, canvas.toBuffer('image/png'));
}
