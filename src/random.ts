/**
 * mulberry32, returns a reproducible random function when a seed is given.
 * @param seed seed value
 * @returns random function in [0, 1)
 */
export function createRandom(seed?: number): () => number {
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
