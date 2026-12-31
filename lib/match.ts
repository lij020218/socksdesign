import { PRODUCTS } from "./catalog";
import { type Lch, distance, hueGap, isNeutral, lch, sameColor } from "./color";
import type { TrendReport } from "./trends";
import type {
  Colorway,
  Garment,
  GarmentPart,
  Outfit,
  Pairing,
  Product,
  Relation,
  ShoeType,
  SockLength,
  SockPattern,
} from "./types";

/** 양말 색과 만나는 정도. 바로 맞닿는 하의와 신발이 가장 큽니다. */
const WEIGHT: Record<GarmentPart, number> = {
  bottom: 1,
  shoes: 0.9,
  dress: 0.9,
  top: 0.6,
  outer: 0.6,
  bag: 0.5,
  accessory: 0.4,
};
/** 데님, 브라운 구두처럼 다른 색을 받쳐주는 색의 선명함 한계 */
const QUIET = 0.08;
const NEAR: GarmentPart[] = ["bottom", "shoes", "dress"];

/** 눈에 먼저 들어오는 양말 색. 무늬가 있으면 더 선명한 쪽입니다. */
export function keyColor(p: Product): string {
  const accent = lch(p.accent);
  return p.pattern !== "marl" && !isNeutral(accent) && accent.c > lch(p.base).c ? p.accent : p.base;
}

const LABEL: Record<Relation, string> = {
  tonal: "톤온톤",
  echo: "색 반복",
  family: "같은 계열",
  neutral: "뉴트럴",
  accent: "포인트",
  contrast: "보색 대비",
  trend: "트렌드 배색",
  mixed: "믹스",
};

const BASE_SCORE: Record<Relation, number> = {
  trend: 9,
  echo: 8,
  tonal: 7.5,
  accent: 6.5,
  family: 6,
  neutral: 5.5,
  contrast: 5,
  mixed: 1,
};

interface Read extends Garment {
  lch: Lch;
}

export interface Match extends Colorway {
  product: Product;
  score: number;
}

const strongest = (list: Read[]) => [...list].sort((a, b) => WEIGHT[b.part] - WEIGHT[a.part])[0];

function relate(sock: Lch, garments: Read[]): { relation: Relation; garment?: Read } {
  const same = garments.filter((g) => sameColor(sock, g.lch));
  const near = strongest(same.filter((g) => NEAR.includes(g.part)));
  if (near) return { relation: "tonal", garment: near };
  const far = strongest(same);
  if (far) return { relation: "echo", garment: far };
  if (isNeutral(sock)) return { relation: "neutral" };

  const colored = garments.filter((g) => !isNeutral(g.lch));
  const family = strongest(colored.filter((g) => hueGap(sock, g.lch) < 28));
  if (family) return { relation: "family", garment: family };
  if (colored.every((g) => g.lch.c < QUIET)) return { relation: "accent" };
  const opposite = strongest(colored.filter((g) => hueGap(sock, g.lch) > 145));
  if (opposite && colored.length === 1) return { relation: "contrast", garment: opposite };
  return { relation: "mixed" };
}

function describe(relation: Relation, g?: Read): string {
  switch (relation) {
    case "tonal":
      return `${g!.name} 색을 발목까지 그대로 잇습니다.`;
    case "echo":
      return `${g!.name} 색을 발목에서 한 번 더 씁니다.`;
    case "family":
      return `${g!.name} 색과 같은 계열에서 농도만 달리합니다.`;
    case "contrast":
      return `${g!.name} 색의 반대편에 있는 색으로 서로를 선명하게 합니다.`;
    case "accent":
      return "차분하게 정리한 착장에 색을 하나만 더합니다.";
    case "neutral":
      return "착장의 색을 건드리지 않고 하의와 신발 사이를 비워둡니다.";
    case "trend":
      return "";
    case "mixed":
      return "착장에 없던 색을 하나 더합니다.";
  }
}

function pair(p: Product, garments: Read[], warm: boolean, trends: TrendReport): Pairing {
  const sock = lch(keyColor(p));
  const { relation, garment } = relate(sock, garments);

  for (const t of trends.pairs) {
    for (const [mine, theirs] of [[t.a, t.b], [t.b, t.a]]) {
      if (!sameColor(sock, lch(mine.hex))) continue;
      const g = strongest(garments.filter((x) => sameColor(x.lch, lch(theirs.hex))));
      if (g) {
        return {
          relation: "trend",
          label: LABEL.trend,
          note: `${g.name}에 ${mine.name}, 지금 주목받는 배색입니다.`,
          trend: { text: t.note, source: t.source },
        };
      }
    }
  }

  const color = isNeutral(sock) ? undefined : trends.colors.find((t) => !(warm && t.coldOnly) && sameColor(sock, lch(t.hex)));
  const style = trends.socks.find(
    (t) =>
      (t.pattern || t.length) &&
      (!t.pattern || t.pattern === p.pattern) &&
      (!t.length || t.length === p.length),
  );
  return {
    relation,
    label: LABEL[relation],
    note: describe(relation, garment),
    trend: color
      ? { text: `${color.name}. ${color.note}`, source: color.source }
      : style && { text: style.note, source: style.source },
  };
}

/** 신발마다 잘 맞는 조직, 무늬, 길이 */
const SHOE_FIT: Record<ShoeType, Partial<Record<SockPattern | SockLength, number>>> = {
  sneakers: { sport: 1.5, ankle: 0.5, solid: -1.5, dot: -1 },
  loafers: { argyle: 1.2, solid: 0.5, rib: 0.5, sport: -0.5, ankle: -1 },
  dress: { solid: 2, dot: 1, sport: -4, marl: -2, ankle: -2 },
  boots: { marl: 1.2, rib: 0.3, ankle: -4 },
  flats: { solid: 1, rib: 0.5, sport: -0.5, marl: -2 },
  sandals: { rib: 0.8, sport: 0.8, dot: -1, marl: -2 },
};

function fit(p: Product, { mood, weather, bottom, garments, shoe }: Outfit): number {
  let s = shoe ? (SHOE_FIT[shoe][p.pattern] ?? 0) + (SHOE_FIT[shoe][p.length] ?? 0) : 0;
  const bare = bottom.type === "skirt" || bottom.type === "shorts";
  if (p.length === "knee") s += bare ? 1 : -9;
  if (p.length === "ankle") s += weather === "warm" && bottom.type !== "long" ? 1.5 : -4;
  if (p.pattern === "marl") s += weather === "cold" ? 1 : weather === "warm" ? -6 : -1;
  if (p.pattern === "sport") s += { sporty: 2.5, casual: 1, smart: -1.5, formal: -5 }[mood];
  if (p.pattern === "solid") s += { sporty: -4, casual: -1.5, smart: 1, formal: 2 }[mood];
  if (p.pattern === "dot") s += { sporty: -4, casual: -1.5, smart: 0.5, formal: 1 }[mood];
  if (p.pattern === "argyle") s += { sporty: -4, casual: 0, smart: 1, formal: -0.5 }[mood];
  // 추울 때는 깊은 색, 더울 때는 밝은 색
  const sock = lch(keyColor(p));
  if (!isNeutral(sock) && weather !== "mild") s += (weather === "cold" ? 0.55 - sock.l : sock.l - 0.55) * 3;
  if (!["solid", "rib", "marl"].includes(p.pattern) && garments.some((g) => g.patterned)) s -= 3;
  return s;
}

/** 모든 상품의 색을 이 착장에 대어 보고 어울리는 순서로 돌려줍니다. */
export function rank(outfit: Outfit, trends: TrendReport): Match[] {
  const garments = outfit.garments.map((g) => ({ ...g, lch: lch(g.hex) }));
  const vivid = garments.filter((g) => !isNeutral(g.lch) && g.lch.c > 0.12);

  return PRODUCTS.map((product) => {
    const pairing = pair(product, garments, outfit.weather === "warm", trends);
    const sock = lch(keyColor(product));
    let score = BASE_SCORE[pairing.relation] + fit(product, outfit);
    if (pairing.trend && pairing.relation !== "trend") score += 1.2;
    // 블랙 바지에 네이비 양말처럼 맞추려다 어긋나 보이는 어두운 색
    if (
      pairing.relation === "neutral" &&
      sock.l < 0.36 &&
      garments.some((g) => NEAR.includes(g.part) && g.lch.l < 0.32 && distance(sock, g.lch) < 0.13)
    ) score -= 2.5;
    // 선명한 색이 이미 둘이면 하나 더 얹지 않습니다.
    if (vivid.length >= 2 && !isNeutral(sock) && ["accent", "contrast", "mixed"].includes(pairing.relation)) score -= 3;
    // 격식 있는 착장에서는 선명할수록 조심합니다.
    if (outfit.mood === "formal") score -= Math.max(0, sock.c - 0.1) * 12;
    return { product, productId: product.id, pairing, score };
  }).sort((a, b) => b.score - a.score);
}

/** 최종 선택에 올릴 후보. 비슷한 것만 남지 않게 색이 하는 일별로 자리를 나눕니다. */
export function shortlist(ranked: Match[]): Match[] {
  const groups: [Relation[], number][] = [
    [["trend"], 4],
    [["tonal", "neutral"], 5],
    [["echo", "family"], 4],
    [["accent", "contrast"], 7],
  ];
  const chosen = new Set<Match>();
  for (const [relations, seats] of groups) {
    const perColor = relations.includes("accent") ? 1 : 2;
    const colors = new Map<string, number>();
    let left = seats;
    for (const m of ranked) {
      if (!left) break;
      if (m.score < 3 || !relations.includes(m.pairing.relation)) continue;
      const color = m.product.colorName;
      if ((colors.get(color) ?? 0) >= perColor) continue;
      colors.set(color, (colors.get(color) ?? 0) + 1);
      chosen.add(m);
      left--;
    }
  }
  for (const m of ranked) {
    if (chosen.size >= 6) break;
    chosen.add(m);
  }
  return ranked.filter((m) => chosen.has(m));
}

/** 같은 디자인에서 이 착장에 어울리는 색들. 고른 색이 맨 앞입니다. */
export function colorsFor(product: Product, ranked: Match[], limit = 6): Colorway[] {
  const same = ranked.filter((m) => m.product.designId === product.designId);
  return [
    ...same.filter((m) => m.product === product),
    ...same.filter((m) => m.product !== product && m.pairing.relation !== "mixed"),
  ]
    .slice(0, limit)
    .map(({ productId, pairing }) => ({ productId, pairing }));
}
