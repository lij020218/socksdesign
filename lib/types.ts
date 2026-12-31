export type SockLength = "ankle" | "crew" | "knee";

export type SockPattern =
  | "solid"
  | "rib"
  | "sport"
  | "stripe"
  | "dot"
  | "argyle"
  | "marl";

/** 양말을 렌더링하는 데 필요한 디자인 값 */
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

/** 디자인 하나의 색 하나. 추천, 착용 이미지, 구매의 단위입니다. */
export interface Product extends SockLook {
  id: string;
  designId: string;
  name: string;
  colorName: string;
  price: number;
  material: string;
  /** AI가 어울림을 판단할 때 읽는 설명 */
  styling: string;
  photo?: string;
  buyUrl?: string;
}

export const BOTTOMS = ["long", "cropped", "shorts", "skirt"] as const;
export type BottomType = (typeof BOTTOMS)[number];

export const GARMENT_PARTS = ["outer", "top", "dress", "accessory", "bag", "bottom", "shoes"] as const;
export type GarmentPart = (typeof GARMENT_PARTS)[number];

/** 사진에서 읽은 옷 한 벌 */
export interface Garment {
  part: GarmentPart;
  /** 예: "차콜 울 코트" */
  name: string;
  hex: string;
  /** 무늬나 로고가 눈에 띄는 옷인지 */
  patterned: boolean;
}

export const MOODS = ["formal", "smart", "casual", "sporty"] as const;
export type Mood = (typeof MOODS)[number];
export const SHOE_TYPES = ["sneakers", "loafers", "dress", "boots", "flats", "sandals"] as const;
export type ShoeType = (typeof SHOE_TYPES)[number];
export const WEATHERS = ["warm", "mild", "cold"] as const;
export type Weather = (typeof WEATHERS)[number];

export interface Outfit {
  garments: Garment[];
  mood: Mood;
  weather: Weather;
  bottom: { type: BottomType; hex: string };
  /** 사진에서 읽었거나 손님이 알려준 신발. 모르면 null (색은 garments의 shoes에 있습니다) */
  shoe: ShoeType | null;
}

export interface Source {
  name: string;
  url: string;
}

export type Relation = "tonal" | "echo" | "family" | "neutral" | "accent" | "contrast" | "trend" | "mixed";

/** 이 착장에서 양말 색이 하는 일. 색을 실제로 계산해 정합니다. */
export interface Pairing {
  relation: Relation;
  label: string;
  note: string;
  /** 색과 무늬가 실제로 맞을 때만 붙는 트렌드 근거 */
  trend?: { text: string; source: Source };
}

export interface Colorway {
  productId: string;
  pairing: Pairing;
}

export interface Pick extends Colorway {
  reason: string;
  /** 같은 디자인의 다른 색. 이 착장에 어울리는 순서 */
  colors: Colorway[];
}

export interface OutfitReading {
  headline: string;
  summary: string;
  outfit: Outfit;
  picks: Pick[];
}

/** 사진에서 다리 아래쪽이 차지하는 세로 범위 (0=맨 위, 1=맨 아래) */
export interface LegRegion {
  top: number;
  bottom: number;
}

/** 사진에서 사람이 차지하는 범위 (0~1) */
export interface Box extends LegRegion {
  left: number;
  right: number;
}

export type TryOnStatus =
  | {
      available: true;
      region: LegRegion;
      /** 사진 속 발에 신발을 신고 있는지 */
      shod: boolean;
      /** 나이를 사진으로 판단할 수 없어 성인인지 물어봐야 하는지 */
      askAdult: boolean;
    }
  | { available: false; reason: "feet-hidden" | "adults-only" };

/** 사진을 읽은 결과. 추천은 신발까지 확인한 뒤에 합니다. */
export interface ReadResponse {
  headline: string;
  summary: string;
  outfit: Outfit;
  person: Box | null;
  tryOn: TryOnStatus;
}
