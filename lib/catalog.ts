import type { Product, SockLength, SockLook } from "./types";

/**
 * 상품 목록. 지금은 화면을 채우기 위한 예시 상품입니다.
 * 디자인마다 색을 나열하면, 색 하나하나가 추천 후보가 됩니다.
 * 이 배열을 바꾸면 추천, 상품 카드, 착용 이미지에 모두 반영됩니다.
 * - 실제 사진이 있으면 색의 photo에 경로(public 기준)를, 구매 주소는 buyUrl에 넣습니다.
 * - 사진이 없으면 `npm run render:products`로 이미지를 다시 만듭니다.
 */
export const CATALOG_IS_SAMPLE = true;

const COTTON = "면 80%, 나일론 17%, 엘라스탄 3%";
const FINE = "코마면 78%, 나일론 20%, 엘라스탄 2%";
const WOOL = "울 45%, 아크릴 35%, 나일론 20%";

interface Color {
  id: string;
  name: string;
  base: string;
  accent?: string;
  trim?: string;
  photo?: string;
  /** 비어 있으면 카드에 "판매 준비 중"으로 표시 */
  buyUrl?: string;
}

interface Design extends Pick<SockLook, "length" | "pattern"> {
  id: string;
  name: string;
  price: number;
  material: string;
  styling: string;
  colors: Color[];
}

const DESIGNS: Design[] = [
  {
    id: "rib",
    name: "립 삭스",
    price: 12900,
    length: "crew",
    pattern: "rib",
    material: COTTON,
    styling: "색이 주인공인 기본 골지. 로퍼, 스니커즈, 부츠 어디에나. 캐주얼부터 스마트 캐주얼까지.",
    colors: [
      { id: "white", name: "화이트", base: "#F2F2EF" },
      { id: "ecru", name: "에크루", base: "#E6DCC8" },
      { id: "grey", name: "그레이", base: "#97999D" },
      { id: "black", name: "블랙", base: "#17171A" },
      { id: "brown", name: "초콜릿 브라운", base: "#4A3026" },
      { id: "clay", name: "클레이", base: "#B88874" },
      { id: "red", name: "레드", base: "#A80F18" },
      { id: "burgundy", name: "버건디", base: "#571420" },
      { id: "orange", name: "오렌지", base: "#DE5F32" },
      { id: "mustard", name: "머스터드", base: "#BE8A1E" },
      { id: "butter", name: "버터 옐로", base: "#F1E0A0" },
      { id: "lime", name: "라임", base: "#BFD257" },
      { id: "olive", name: "올리브", base: "#55573A" },
      { id: "green", name: "딥 그린", base: "#1E4A34" },
      { id: "teal", name: "틸", base: "#25585C" },
      { id: "aqua", name: "아쿠아", base: "#85CED1" },
      { id: "sky", name: "베이비 블루", base: "#A9C8E6" },
      { id: "blue", name: "코발트 블루", base: "#1F42B0" },
      { id: "purple", name: "퍼플", base: "#5A3C96" },
      { id: "pink", name: "핑크", base: "#EFA3BF" },
    ],
  },
  {
    id: "fine",
    name: "파인 게이지 삭스",
    price: 14900,
    length: "crew",
    pattern: "solid",
    material: FINE,
    styling: "얇고 매끈한 조직. 슬랙스와 구두 사이의 선을 끊지 않는다. 포멀, 미니멀.",
    colors: [
      { id: "black", name: "블랙", base: "#141416" },
      { id: "charcoal", name: "차콜", base: "#45474C" },
      { id: "navy", name: "네이비", base: "#182137" },
      { id: "brown", name: "에스프레소", base: "#3A2720" },
      { id: "burgundy", name: "버건디", base: "#4E1420" },
      { id: "green", name: "포레스트", base: "#1D3B2C" },
      { id: "sky", name: "베이비 블루", base: "#B4CDE6" },
    ],
  },
  {
    id: "sport",
    name: "투 라인 삭스",
    price: 11900,
    length: "crew",
    pattern: "sport",
    material: COTTON,
    styling: "스포티, 캐주얼. 스니커즈, 반바지, 스웨트셋업, 와이드 데님. 단정한 스커트의 긴장을 풀 때도.",
    colors: [
      { id: "white", name: "화이트 블랙", base: "#F2F2EF", accent: "#111113" },
      { id: "red", name: "화이트 레드", base: "#F2F2EF", accent: "#B4141E" },
      { id: "blue", name: "화이트 블루", base: "#F2F2EF", accent: "#1F42B0" },
      { id: "green", name: "에크루 그린", base: "#E9E1CF", accent: "#1E4A34" },
      { id: "black", name: "블랙 화이트", base: "#161618", accent: "#EDEDE9" },
    ],
  },
  {
    id: "argyle",
    name: "아가일 삭스",
    price: 16900,
    length: "crew",
    pattern: "argyle",
    material: FINE,
    styling: "클래식한 다이아몬드 무늬. 로퍼, 치노, 니트, 스커트. 무늬 없는 착장에 쓴다.",
    colors: [
      { id: "mono", name: "모노", base: "#77787C", accent: "#1A1A1C", trim: "#DEDCD6" },
      { id: "brown", name: "브라운 스카이", base: "#4A3026", accent: "#A9C8E6", trim: "#E6DCC8" },
      { id: "burgundy", name: "버건디 핑크", base: "#571420", accent: "#D994A8", trim: "#E6DCC8" },
      { id: "green", name: "그린 네이비", base: "#234A38", accent: "#182137", trim: "#D8CDB2" },
    ],
  },
  {
    id: "stripe",
    name: "스트라이프 삭스",
    price: 13900,
    length: "crew",
    pattern: "stripe",
    material: COTTON,
    styling: "셔츠, 데님, 무지 니트. 단정한 착장에 리듬을 준다.",
    colors: [
      { id: "grey", name: "그레이", base: "#ECEBE7", accent: "#6D6F74" },
      { id: "navy", name: "네이비", base: "#ECE6D8", accent: "#1C2743" },
      { id: "sky", name: "스카이 레드", base: "#A9C8E6", accent: "#A80F18" },
      { id: "mint", name: "민트 버터", base: "#F1E0A0", accent: "#8CCDB4" },
    ],
  },
  {
    id: "marl",
    name: "멜란지 울 삭스",
    price: 18900,
    length: "crew",
    pattern: "marl",
    material: WOOL,
    styling: "추운 날. 부츠, 울 코트, 두꺼운 데님에 질감을 더한다.",
    colors: [
      { id: "charcoal", name: "차콜", base: "#4B4C50", accent: "#A3A5A9" },
      { id: "oat", name: "오트", base: "#B7A588", accent: "#EDE3CF" },
      { id: "green", name: "모스", base: "#3F4A35", accent: "#8C9478" },
    ],
  },
  {
    id: "long",
    name: "립 롱 삭스",
    price: 17900,
    length: "knee",
    pattern: "rib",
    material: COTTON,
    styling: "무릎 아래까지 올려 신는다. 스커트, 쇼츠에 로퍼나 부츠. 긴 바지에는 쓰지 않는다.",
    colors: [
      { id: "grey", name: "그레이", base: "#8D8F94" },
      { id: "black", name: "블랙", base: "#17171A" },
      { id: "burgundy", name: "버건디", base: "#571420" },
      { id: "ecru", name: "에크루", base: "#E6DCC8" },
    ],
  },
  {
    id: "dot",
    name: "핀 도트 삭스",
    price: 14900,
    length: "crew",
    pattern: "dot",
    material: FINE,
    styling: "포멀한 착장의 작은 변주. 슬랙스, 더비 슈즈, 테일러드 재킷.",
    colors: [
      { id: "black", name: "블랙", base: "#17171A", accent: "#E9E7E1" },
      { id: "burgundy", name: "버건디", base: "#4E1420", accent: "#E6DCC8" },
    ],
  },
  {
    id: "ankle",
    name: "앵클 삭스",
    price: 8900,
    length: "ankle",
    pattern: "rib",
    material: COTTON,
    styling: "발목만 살짝 덮는다. 더운 날 반바지, 크롭 팬츠, 러닝화.",
    colors: [
      { id: "white", name: "화이트", base: "#F2F2EF" },
      { id: "black", name: "블랙", base: "#17171A" },
      { id: "sky", name: "베이비 블루", base: "#A9C8E6" },
    ],
  },
];

export const PRODUCTS: Product[] = DESIGNS.flatMap(({ colors, id: designId, ...design }) =>
  colors.map(({ id, name, accent, ...color }) => ({
    ...design,
    ...color,
    id: `${designId}-${id}`,
    designId,
    colorName: name,
    accent: accent ?? color.base,
  })),
);

export const LENGTH_LABEL: Record<SockLength, string> = {
  ankle: "앵클",
  crew: "크루",
  knee: "롱",
};

const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
export const findProduct = (id: string) => byId.get(id);

export const fullName = (p: Product) => `${p.name} ${p.colorName}`;

export const productImage = (p: Product) => p.photo ?? `/products/${p.id}.webp`;

export const formatWon = (n: number) => `${n.toLocaleString("ko-KR")}원`;
