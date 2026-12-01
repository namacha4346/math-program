// シード付き乱数（同じシードなら同じ問題が再現できる）
export function rng(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  return {
    next,
    int,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    intNot: (lo, hi, ex) => { let v; do v = int(lo, hi); while (ex.includes(v)); return v; },
    chance: (p) => next() < p,
  };
}

export const newSeed = () => Math.floor(Math.random() * 2 ** 31);
