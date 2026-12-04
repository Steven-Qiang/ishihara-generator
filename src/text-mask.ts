import type { SKRSContext2D } from '@napi-rs/canvas';
import type { PlateTarget, SymbolShape } from './types';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { drawSymbol, drawTracingPath } from './symbols';

/**
 * Text, symbol, path or image rasterisation settings.
 */
export interface TextMaskOptions {
  width: number;
  height: number;
  text?: string;
  symbol?: SymbolShape;
  tracing?: boolean;
  image?: string;
  targets?: PlateTarget[];
  fontSize: number;
  fontPath?: string;
}

/**
 * Draw one target on a context whose origin is already its centre.
 * @param ctx canvas context, translated to the target centre
 * @param target what to draw
 * @param size bounding size in pixels
 * @param rotation rotation in radians
 * @param fontFamily font family for text targets
 */
async function drawTarget(
  ctx: SKRSContext2D,
  target: PlateTarget,
  size: number,
  rotation: number,
  fontFamily: string,
): Promise<void> {
  if (target.image) {
    let image;

    try {
      image = await loadImage(target.image);
    }
    catch {
      throw new Error(`Failed to load image: ${target.image}`);
    }

    const scale = size / Math.max(image.width, image.height);
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    ctx.rotate(rotation);
    ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    return;
  }

  ctx.rotate(rotation);

  if (target.symbol) {
    drawSymbol(ctx, target.symbol, 0, 0, size);
    return;
  }

  if (target.text) {
    ctx.font = `${size}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(target.text, 0, 0);
  }
}

/**
 * Rasterise one target and merge it into the mask, encoding its index.
 * @param mask output mask, 0 for background and `index + 1` for this target
 * @param index target position in the targets array
 * @param target what to draw and where
 * @param options canvas and font settings
 */
async function mergeTarget(
  mask: Uint8Array,
  index: number,
  target: PlateTarget,
  options: TextMaskOptions,
  fontFamily: string,
): Promise<void> {
  const canvas = createCanvas(options.width, options.height);
  const ctx = canvas.getContext('2d');
  const centerX = (target.x ?? 0.5) * options.width;
  const centerY = (target.y ?? 0.5) * options.height;
  const size = (target.size ?? 0.5) * Math.min(options.width, options.height);

  ctx.fillStyle = '#ffffff';
  ctx.save();
  ctx.translate(centerX, centerY);
  await drawTarget(ctx, target, size, target.rotation ?? 0, fontFamily);
  ctx.restore();

  const { data } = ctx.getImageData(0, 0, options.width, options.height);

  for (let i = 0; i < mask.length; i++) {
    const alpha = data[i * 4 + 3];
    const luminance = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];

    if (alpha > 128 && luminance > 128) {
      mask[i] = index + 1;
    }
  }
}

/**
 * Rasterise the targets into a labelled mask: 0 is background, `n` is the n-th target.
 * @param options target and canvas settings
 * @returns mask buffer of `width * height` bytes
 */
export async function createTextMask(options: TextMaskOptions): Promise<Uint8Array> {
  if (options.fontPath) {
    try {
      GlobalFonts.registerFromPath(options.fontPath, 'CustomFont');
    }
    catch {
      console.warn('Failed to register custom font, falling back to default');
    }
  }

  const fontFamily = options.fontPath ? 'CustomFont' : 'Arial';
  const mask = new Uint8Array(options.width * options.height);

  if (options.targets?.length) {
    for (let index = 0; index < options.targets.length; index++) {
      await mergeTarget(mask, index, options.targets[index], options, fontFamily);
    }

    return mask;
  }

  const single: PlateTarget = options.tracing
    ? { text: ' ' }
    : {
        text: options.symbol || options.image ? undefined : options.text,
        symbol: options.symbol,
        image: options.image,
        size: options.image ? 0.8 : undefined,
      };

  if (options.tracing) {
    const canvas = createCanvas(options.width, options.height);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    drawTracingPath(ctx, options.width, options.height, Math.min(options.width, options.height) * 0.06);
    const { data } = ctx.getImageData(0, 0, options.width, options.height);

    for (let i = 0; i < mask.length; i++) {
      const alpha = data[i * 4 + 3];
      const luminance = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];

      if (alpha > 128 && luminance > 128) {
        mask[i] = 1;
      }
    }

    return mask;
  }

  await mergeTarget(mask, 0, single, options, fontFamily);

  return mask;
}
