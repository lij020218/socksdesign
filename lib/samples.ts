import { findProduct } from "./catalog";
import { colorsFor, rank } from "./match";
import type { TrendReport } from "./trends";
import type { Outfit, OutfitReading } from "./types";

interface Sample {
  id: string;
  label: string;
  headline: string;
  summary: string;
  outfit: Outfit;
  picks: { productId: string; reason: string }[];
}

export interface Look {
  id: string;
  label: string;
  reading: OutfitReading;
}

/** 사진 없이 결과 화면을 볼 수 있는 예시 룩. 이미지는 public/looks/{id}.webp */
export const SAMPLES: Sample[] = [
  {
    id: "black-slacks",
    label: "블랙 슬랙스",
    headline: "블랙 와이드 슬랙스",
    summary: "검은 선 하나로 곧게 떨어지는 착장입니다.",
    outfit: {
      garments: [{ part: "bottom", name: "블랙 와이드 슬랙스", hex: "#1D1E22", patterned: false }],
      mood: "smart",
      weather: "cold",
      bottom: { type: "long", hex: "#1D1E22" },
      shoe: null,
    },
    picks: [
      { productId: "rib-sky", reason: "검은 밑단 아래로 옅은 하늘색이 드러나 무거운 선을 가볍게 끊습니다." },
      { productId: "fine-black", reason: "슬랙스에서 발끝까지 이어지는 검은 선을 끊지 않습니다." },
      { productId: "rib-red", reason: "검은 밑단 아래로 보이는 붉은색이 착장의 유일한 색이 됩니다." },
    ],
  },
  {
    id: "grey-skirt",
    label: "그레이 스커트",
    headline: "그레이 울 스커트",
    summary: "채도를 뺀 그레이로 차분하게 정리한 착장입니다.",
    outfit: {
      garments: [{ part: "bottom", name: "그레이 울 스커트", hex: "#77797F", patterned: false }],
      mood: "smart",
      weather: "cold",
      bottom: { type: "skirt", hex: "#77797F" },
      shoe: null,
    },
    picks: [
      { productId: "long-burgundy", reason: "차가운 그레이 아래로 깊은 버건디를 길게 올려 온도를 더합니다." },
      { productId: "argyle-mono", reason: "스커트의 그레이를 무채색 아가일로 발끝까지 이어갑니다." },
      { productId: "sport-blue", reason: "단정한 그레이 스커트에 푸른 선 두 개로 긴장을 풀어줍니다." },
    ],
  },
  {
    id: "raw-denim",
    label: "로 데님",
    headline: "크롭 로 데님",
    summary: "짙은 인디고 데님을 짧게 끊어 발목을 드러낸 착장입니다.",
    outfit: {
      garments: [{ part: "bottom", name: "크롭 로 데님", hex: "#25324A", patterned: false }],
      mood: "casual",
      weather: "mild",
      bottom: { type: "cropped", hex: "#25324A" },
      shoe: null,
    },
    picks: [
      { productId: "rib-red", reason: "짙은 인디고 위에서 붉은색이 또렷하게 살아납니다." },
      { productId: "rib-ecru", reason: "인디고와 대비되면서도 흰색보다 부드럽게 이어집니다." },
      { productId: "argyle-brown", reason: "브라운과 하늘색이 섞인 무늬가 데님의 푸른색을 받아줍니다." },
    ],
  },
];

export function sampleLooks(trends: TrendReport): Look[] {
  return SAMPLES.map(({ id, label, headline, summary, outfit, picks }) => {
    const ranked = rank(outfit, trends);
    return {
      id,
      label,
      reading: {
        headline,
        summary,
        outfit,
        picks: picks.map(({ productId, reason }) => {
          const colors = colorsFor(findProduct(productId)!, ranked);
          return {
            productId,
            reason,
            pairing: colors[0].pairing,
            colors: colors.filter((c) => c.productId === productId || !picks.some((p) => p.productId === c.productId)),
          };
        }),
      },
    };
  });
}
