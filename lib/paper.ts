// Torn paper edges and hills as clip-path polygons, drawn from seeded noise so the server and
// the browser always get the same shape.

function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** A sheet torn on all four sides; `amp` is how deep the tear goes, in px. */
export function tornSheet(seed: number, amp = 8, n = 16): string {
  const r = random(seed);
  const side = () => {
    const tilt = r() * 0.5;
    return Array.from({ length: n + 1 }, (_, i) => r1((tilt * (i / n) + r() * 0.5) * amp));
  };
  const at = (i: number) => r1((i / n) * 100);
  const [top, right, bottom, left] = [side(), side(), side(), side()];
  return `polygon(${[
    ...top.map((v, i) => `${at(i)}% ${v}px`),
    ...right.map((v, i) => `calc(100% - ${v}px) ${at(i)}%`),
    ...bottom.map((v, i) => `${at(n - i)}% calc(100% - ${v}px)`),
    ...left.map((v, i) => `${v}px ${at(n - i)}%`),
  ].join(",")})`;
}

/** A hill: a slow swell across the width with a torn top. `swell` is its height in % of the layer. */
export function ridge(seed: number, swell = 30, n = 72): string {
  const r = random(seed);
  const a = r() * 6.28;
  const b = r() * 6.28;
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const slow = 0.5 + 0.35 * Math.sin(t * 5 + a) + 0.15 * Math.sin(t * 11 + b);
    return `${r1(t * 100)}% calc(${r1(slow * swell)}% + ${r1(3 + r() * 7)}px)`;
  });
  return `polygon(${points.join(",")},100% 100%,0 100%)`;
}
