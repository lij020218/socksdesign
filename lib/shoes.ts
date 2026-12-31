import type { Outfit, ShoeType } from "./types";

export const SHOES: { type: ShoeType; label: string }[] = [
  { type: "sneakers", label: "스니커즈" },
  { type: "loafers", label: "로퍼" },
  { type: "dress", label: "구두" },
  { type: "boots", label: "부츠" },
  { type: "flats", label: "플랫, 메리제인" },
  { type: "sandals", label: "샌들" },
];

export const SHOE_COLORS = [
  { name: "블랙", hex: "#17171A" },
  { name: "화이트", hex: "#F0F0EC" },
  { name: "그레이", hex: "#8E9094" },
  { name: "베이지", hex: "#CDB99A" },
  { name: "브라운", hex: "#5A3A2A" },
  { name: "버건디", hex: "#571420" },
  { name: "네이비", hex: "#1E2A44" },
  { name: "실버", hex: "#C2C4C8" },
];

export type ShoeChoice = { type: ShoeType; color: (typeof SHOE_COLORS)[number] } | null;

/** 손님이 고른 신발을 착장에 넣습니다. null이면 신발 없이 추천합니다. */
export function withShoes(outfit: Outfit, choice: ShoeChoice): Outfit {
  const garments = outfit.garments.filter((g) => g.part !== "shoes");
  if (!choice) return { ...outfit, garments, shoe: null };
  const { label } = SHOES.find((s) => s.type === choice.type)!;
  return {
    ...outfit,
    shoe: choice.type,
    garments: [
      ...garments,
      { part: "shoes", name: `${choice.color.name} ${label}`, hex: choice.color.hex, patterned: false },
    ],
  };
}
