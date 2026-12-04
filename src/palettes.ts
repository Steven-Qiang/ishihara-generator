import type { PaletteName } from './types';
import { hueRing } from './colors';

/**
 * Farnsworth-Munsell D-15 ring, split into a warm and a cool half.
 */
const D15 = hueRing(16);

/**
 * Built-in palettes. `on` is for circles inside the text.
 */
export const PALETTES: Record<PaletteName, { on: string[]; off: string[] }> = {
  'classic': {
    on: ['#e8734a', '#d9542b', '#f08a5d'],
    off: ['#9ca594', '#acb4a5', '#bbb964', '#d7daaa', '#e5d57d', '#d1d6af'],
  },
  'blue-yellow': {
    on: ['#2f5f96', '#3b6ea5', '#28517f'],
    off: ['#d9c27e', '#c9b06a', '#e6d495', '#bfa95e'],
  },
  'monochrome': {
    on: ['#4a4a4a', '#5a5a5a', '#3d3d3d'],
    off: ['#d8d8d8', '#c4c4c4', '#eeeeee', '#b0b0b0'],
  },
  'd15': {
    on: D15.slice(0, 8),
    off: D15.slice(8),
  },
};
