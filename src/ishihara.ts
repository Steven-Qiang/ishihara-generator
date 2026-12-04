import { writeFile } from 'node:fs/promises';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';

const DEFAULT_ON_COLORS = ['#e8734a', '#d9542b', '#f08a5d'];
const DEFAULT_OFF_COLORS = ['#9ca594', '#acb4a5', '#bbb964', '#d7daaa', '#e5d57d', '#d1d6af'];

/**
 * One circle of the plate.
 */
export interface Circle {
  /**
   * Centre x coordinate.
   */
  x: number;
  /**
   * Centre y coordinate.
   */
  y: number;
  /**
   * Radius in pixels.
   */
  radius: number;
  /**
   * Fill colour as a CSS colour string.
   */
  color: string;
}

/**
 * Generator options.
 */
export interface IshiharaOptions {
  /**
   * Text drawn into the plate.
   */
  text?: string;
  /**
   * Font size in pixels.
   */
  fontSize?: number;
  /**
   * Font file registered as `CustomFont`.
   */
  fontPath?: string;
  /**
   * Canvas background as a CSS colour string.
   */
  backgroundColor?: string;
  /**
   * Palettes: `on` for circles inside the text, `off` for every other circle.
   */
  colors?: {
    on?: string[];
    off?: string[];
  };
  /**
   * Smallest circle radius.
   */
  minRadius?: number;
  /**
   * Largest circle radius.
   */
  maxRadius?: number;
  /**
   * Fixed seed, so the same plate can be produced again.
   */
  seed?: number;
}

interface ResolvedOptions {
  text: string;
  fontSize: number;
  fontPath?: string;
  backgroundColor: string;
  colors: {
    on: string[];
    off: string[];
  };
  minRadius: number;
  maxRadius: number;
}

/**
 * mulberry32, returns a reproducible random function when a seed is given.
 * @param seed seed value
 */
function createRandom(seed?: number): () => number {
  if (seed === undefined) {
    return Math.random;
  }

  let state = seed >>> 0;

  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Ishihara plate generator.
 */
export class IshiharaGenerator {
  /**
   * Plate width.
   */
  private width: number;
  /**
   * Plate height.
   */
  private height: number;
  /**
   * Circles placed so far.
   */
  private circles: Circle[] = [];
  /**
   * Text mask, 1 where the pixel belongs to the text.
   */
  private textMask: Uint8Array = new Uint8Array(0);
  /**
   * Resolved options.
   */
  private options: ResolvedOptions;
  /**
   * Random source.
   */
  private random: () => number;

  /**
   * @param width plate width
   * @param height plate height
   * @param options generator options
   */
  constructor(width: number, height: number, options: IshiharaOptions = {}) {
    this.width = width;
    this.height = height;
    this.options = {
      text: options.text ?? '74',
      fontSize: options.fontSize ?? Math.min(width, height) / 3,
      fontPath: options.fontPath,
      backgroundColor: options.backgroundColor ?? '#ffffff',
      colors: {
        on: options.colors?.on ?? DEFAULT_ON_COLORS,
        off: options.colors?.off ?? DEFAULT_OFF_COLORS,
      },
      minRadius: options.minRadius ?? (width + height) / 500,
      maxRadius: options.maxRadius ?? (width + height) / 180,
    };
    this.random = createRandom(options.seed);
  }

  /**
   * Rasterise the text into a mask.
   */
  private async createTextMask(): Promise<void> {
    if (this.options.fontPath) {
      try {
        GlobalFonts.registerFromPath(this.options.fontPath, 'CustomFont');
      }
      catch {
        console.warn('Failed to register custom font, falling back to default');
      }
    }

    const canvas = createCanvas(this.width, this.height);
    const ctx = canvas.getContext('2d');
    ctx.font = `${this.options.fontSize}px ${this.options.fontPath ? 'CustomFont' : 'Arial'}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(this.options.text, this.width / 2, this.height / 2);

    const { data } = ctx.getImageData(0, 0, this.width, this.height);
    this.textMask = new Uint8Array(this.width * this.height);

    for (let i = 0; i < this.textMask.length; i++) {
      if (data[i * 4 + 3] > 128) {
        this.textMask[i] = 1;
      }
    }
  }

  /**
   * @param x x coordinate
   * @param y y coordinate
   * @returns true when the point falls on the text
   */
  private isInTextMask(x: number, y: number): boolean {
    const pixelX = Math.floor(x);
    const pixelY = Math.floor(y);

    if (pixelX < 0 || pixelX >= this.width || pixelY < 0 || pixelY >= this.height) {
      return false;
    }

    return this.textMask[pixelY * this.width + pixelX] === 1;
  }

  /**
   * Build one circle, coloured by the palette its centre falls into.
   */
  private generateCircle(): Circle {
    const baseRadius = this.random() * (this.options.maxRadius - this.options.minRadius) + this.options.minRadius;
    const angle = this.random() * Math.PI * 2;
    const distanceFromCenter = this.random() * (this.width * 0.48 - baseRadius);

    const x = this.width * 0.5 + Math.cos(angle) * distanceFromCenter;
    const y = this.height * 0.5 + Math.sin(angle) * distanceFromCenter;

    const inTextMask = this.isInTextMask(x, y);
    const radius = inTextMask ? baseRadius * 1.1 : baseRadius;
    const palette = inTextMask ? this.options.colors.on : this.options.colors.off;
    const color = palette[Math.floor(this.random() * palette.length)];

    return { x, y, radius, color };
  }

  /**
   * @param newCircle circle to test
   * @returns true when it overlaps a circle already placed
   */
  private doesCircleOverlap(newCircle: Circle): boolean {
    return this.circles.some((existingCircle) => {
      const dx = existingCircle.x - newCircle.x;
      const dy = existingCircle.y - newCircle.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      return distance < existingCircle.radius + newCircle.radius;
    });
  }

  /**
   * Place circles on the plate.
   * @param totalCircles target count
   */
  async generate(totalCircles: number = 2000): Promise<void> {
    await this.createTextMask();

    for (let i = 0; i < totalCircles; i++) {
      for (let attempt = 0; attempt < 100; attempt++) {
        const circle = this.generateCircle();

        if (!this.doesCircleOverlap(circle)) {
          this.circles.push(circle);
          break;
        }
      }
    }
  }

  /**
   * Render the plate to disk.
   * @param outputPath file to write
   */
  async save(outputPath: string): Promise<void> {
    const canvas = createCanvas(this.width, this.height);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = this.options.backgroundColor;
    ctx.fillRect(0, 0, this.width, this.height);

    for (const circle of this.circles) {
      ctx.beginPath();
      ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
      ctx.fillStyle = circle.color;
      ctx.fill();
    }

    await writeFile(outputPath, canvas.toBuffer('image/png'));
  }
}
