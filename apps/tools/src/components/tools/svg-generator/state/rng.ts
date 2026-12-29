// Tiny deterministic RNG (mulberry32). Same seed = same sequence.
export function rng(seed: number) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type RNG = ReturnType<typeof rng>;

export const rand = (r: RNG, min: number, max: number) => min + r() * (max - min);
export const randInt = (r: RNG, min: number, max: number) => Math.floor(rand(r, min, max + 1));
export const pick = <T,>(r: RNG, arr: T[]): T => arr[Math.floor(r() * arr.length)];
export const randSeed = () => Math.floor(Math.random() * 2_000_000_000);
