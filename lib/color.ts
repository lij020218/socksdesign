/** OKLCH: 사람 눈이 느끼는 밝기(l), 선명함(c), 색상 각도(h)로 색을 비교합니다. */
export interface Lch {
  l: number;
  c: number;
  h: number;
}

const cache = new Map<string, Lch>();

export function lch(hex: string): Lch {
  const hit = cache.get(hex);
  if (hit) return hit;
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const x = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const y = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const z = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * x + 0.793617785 * y - 0.0040720468 * z;
  const m = 1.9779984951 * x - 2.428592205 * y + 0.4505937099 * z;
  const n = 0.0259040371 * x + 0.7827717662 * y - 0.808675766 * z;
  const out = { l, c: Math.hypot(m, n), h: ((Math.atan2(n, m) * 180) / Math.PI + 360) % 360 };
  if (cache.size < 2000) cache.set(hex, out);
  return out;
}

export function hueGap(a: Lch, b: Lch) {
  const d = Math.abs(a.h - b.h);
  return Math.min(d, 360 - d);
}

/** 두 색의 거리. 0.02면 거의 구분되지 않고, 0.1이면 같은 계열로 읽힙니다. */
export function distance(a: Lch, b: Lch) {
  const rad = Math.PI / 180;
  return Math.hypot(
    a.l - b.l,
    a.c * Math.cos(a.h * rad) - b.c * Math.cos(b.h * rad),
    a.c * Math.sin(a.h * rad) - b.c * Math.sin(b.h * rad),
  );
}

/** 옷에서 바탕 역할을 하는 색: 무채색, 에크루와 베이지, 아주 어두운 네이비와 브라운 */
export const isNeutral = ({ l, c }: Lch) => c < 0.045 || (l < 0.36 && c < 0.06);

/** 같은 이름으로 부를 만한 색인지 */
export function sameColor(a: Lch, b: Lch) {
  if (isNeutral(a) || isNeutral(b)) return distance(a, b) < 0.055 && Math.abs(a.c - b.c) < 0.025;
  return hueGap(a, b) < 22 && Math.abs(a.l - b.l) < 0.13 && Math.abs(a.c - b.c) < 0.09;
}
