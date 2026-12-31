export type SockLength = "ankle" | "crew" | "knee";

export type SockPattern =
  | "solid"
  | "rib"
  | "sport"
  | "stripe"
  | "dot"
  | "check"
  | "argyle"
  | "marl"
  | "heart";

/** 양말 그림을 그리는 데 필요한 디자인 값 */
export interface SockLook {
  length: SockLength;
  pattern: SockPattern;
  /** 바탕색 */
  base: string;
  /** 무늬색 */
  accent: string;
  /** 발목 밴드, 뒤꿈치, 발끝 색. 없으면 바탕색 */
  trim?: string;
}

export interface Product extends SockLook {
  id: string;
  name: string;
  price: number;
  material: string;
  /** AI가 어울림을 판단할 때 읽는 설명 */
  styling: string;
  /** 구매 페이지 주소. 비어 있으면 카드에 "판매 준비 중"으로 표시 */
  buyUrl?: string;
}

export type BottomType = "long" | "cropped" | "shorts" | "skirt";
export type ShoeType = "sneakers" | "loafers" | "boots" | "sandals";

export interface Pick {
  productId: string;
  reason: string;
}

export interface OutfitReading {
  headline: string;
  summary: string;
  palette: { name: string; hex: string }[];
  bottom: { type: BottomType; hex: string };
  shoes: { type: ShoeType; hex: string };
  picks: Pick[];
}

/** 사진에서 다리 아래쪽이 차지하는 세로 범위 (0=맨 위, 1=맨 아래) */
export interface LegRegion {
  top: number;
  bottom: number;
}

export type TryOnStatus =
  | { available: true; region: LegRegion }
  | { available: false; reason: "feet-hidden" | "adults-only" };

export interface RecommendResponse {
  reading: OutfitReading;
  tryOn: TryOnStatus;
}
