/**
 * @param hex colour as `#rrggbb`
 * @returns red, green and blue in 0-255
 */
function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.replace('#', ''), 16);
  return [(value >> 16) & 0xFF, (value >> 8) & 0xFF, value & 0xFF];
}

/**
 * @param r red 0-255
 * @param g green 0-255
 * @param b blue 0-255
 * @returns hue 0-1, saturation 0-1 and lightness 0-1
 */
function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;

  if (max === min) {
    return [0, 0, lightness];
  }

  const delta = max - min;
  const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
  let hue: number;

  if (max === red) {
    hue = ((green - blue) / delta + (green < blue ? 6 : 0)) / 6;
  }
  else if (max === green) {
    hue = ((blue - red) / delta + 2) / 6;
  }
  else {
    hue = ((red - green) / delta + 4) / 6;
  }

  return [hue, saturation, lightness];
}

/**
 * @param hue hue 0-1
 * @param saturation saturation 0-1
 * @param lightness lightness 0-1
 * @returns colour as `#rrggbb`
 */
function hslToHex(hue: number, saturation: number, lightness: number): string {
  if (saturation === 0) {
    const value = Math.round(lightness * 255);
    return `#${value.toString(16).padStart(2, '0').repeat(3)}`;
  }

  const q = lightness < 0.5 ? lightness * (1 + saturation) : lightness + saturation - lightness * saturation;
  const p = 2 * lightness - q;

  const channel = (t: number): number => {
    let position = t;

    if (position < 0) {
      position += 1;
    }

    if (position > 1) {
      position -= 1;
    }

    if (position < 1 / 6) {
      return p + (q - p) * 6 * position;
    }

    if (position < 1 / 2) {
      return q;
    }

    if (position < 2 / 3) {
      return p + (q - p) * (2 / 3 - position) * 6;
    }

    return p;
  };

  const toHex = (value: number): string => Math.round(value * 255).toString(16).padStart(2, '0');

  return `#${toHex(channel(hue + 1 / 3))}${toHex(channel(hue))}${toHex(channel(hue - 1 / 3))}`;
}

/**
 * Build an evenly spaced hue ring, the colour basis of the Farnsworth-Munsell arrangement tests.
 * @param count colours on the ring
 * @param saturation saturation 0-1
 * @param lightness lightness 0-1
 * @returns colours as `#rrggbb`, in hue order
 */
export function hueRing(count: number, saturation = 0.55, lightness = 0.55): string[] {
  return Array.from({ length: count }, (_, index) => hslToHex(index / count, saturation, lightness));
}

/**
 * Scale the saturation of every colour, the way HRR and TMC grade difficulty.
 * @param colors palette to adjust
 * @param factor 1 keeps colours as they are, 0 turns them grey
 * @returns adjusted palette
 */
export function adjustSaturation(colors: string[], factor: number): string[] {
  const clamped = Math.min(1, Math.max(0, factor));

  return colors.map((color) => {
    const [hue, saturation, lightness] = rgbToHsl(...hexToRgb(color));
    return hslToHex(hue, saturation * clamped, lightness);
  });
}
