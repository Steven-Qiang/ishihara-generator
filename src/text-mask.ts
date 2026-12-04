import type { SymbolShape } from './types';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { drawSymbol, drawTracingPath } from './symbols';

/**
 * Text or symbol rasterisation settings.
 */
export interface TextMaskOptions {
  width: number;
  height: number;
  text?: string;
  symbol?: SymbolShape;
  tracing?: boolean;
  fontSize: number;
  fontPath?: string;
}

/**
 * Rasterise the target into a flat mask, 1 where the pixel belongs to it.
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

  const canvas = createCanvas(options.width, options.height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';

  if (options.tracing) {
    drawTracingPath(ctx, options.width, options.height, Math.min(options.width, options.height) * 0.06);
  }
  else if (options.symbol) {
    const size = Math.min(options.width, options.height) * 0.5;
    drawSymbol(ctx, options.symbol, options.width / 2, options.height / 2, size);
  }
  else {
    ctx.font = `${options.fontSize}px ${options.fontPath ? 'CustomFont' : 'Arial'}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(options.text ?? '', options.width / 2, options.height / 2);
  }

  const { data } = ctx.getImageData(0, 0, options.width, options.height);
  const mask = new Uint8Array(options.width * options.height);

  for (let i = 0; i < mask.length; i++) {
    if (data[i * 4 + 3] > 128) {
      mask[i] = 1;
    }
  }

  return mask;
}
