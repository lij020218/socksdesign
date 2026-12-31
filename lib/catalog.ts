import type { Product, SockLength } from "./types";

/**
 * 상품 목록. 지금은 화면을 채우기 위한 예시 상품입니다.
 * 이 배열을 바꾸면 추천, 상품 카드, 착용 이미지에 모두 반영됩니다.
 * - 실제 사진이 있으면 photo에 경로를 넣습니다.
 * - 없으면 `npm run render:products`로 상품 이미지를 다시 만듭니다.
 */
export const CATALOG_IS_SAMPLE = true;

const COTTON = "면 80%, 나일론 17%, 엘라스탄 3%";
const FINE = "코마면 78%, 나일론 20%, 엘라스탄 2%";
const WOOL = "울 45%, 아크릴 35%, 나일론 20%";

export const PRODUCTS: Product[] = [
  {
    id: "rib-ecru",
    name: "립 삭스 에크루",
    price: 12900,
    length: "crew",
    pattern: "rib",
    base: "#E6DCC8",
    accent: "#D4C8B0",
    material: COTTON,
    styling: "따뜻한 뉴트럴. 베이지, 브라운, 데님, 로퍼와 이어진다.",
  },
  {
    id: "rib-red",
    name: "립 삭스 레드",
    price: 12900,
    length: "crew",
    pattern: "rib",
    base: "#A80F18",
    accent: "#7D0A11",
    material: COTTON,
    styling: "무채색 착장에 넣는 단 하나의 색. 블랙, 차콜, 네이비, 그레이.",
  },
  {
    id: "rib-olive",
    name: "립 삭스 올리브",
    price: 12900,
    length: "crew",
    pattern: "rib",
    base: "#55573A",
    accent: "#3F4129",
    material: COTTON,
    styling: "카키, 브라운, 로 데님, 워크웨어. 스웨이드 신발과 톤이 맞는다.",
  },
  {
    id: "sport-white",
    name: "투 라인 삭스 화이트",
    price: 11900,
    length: "crew",
    pattern: "sport",
    base: "#F2F2EF",
    accent: "#111113",
    material: COTTON,
    styling: "스포티, 캐주얼. 스니커즈, 반바지, 스웨트셋업, 와이드 데님.",
  },
  {
    id: "sport-black",
    name: "투 라인 삭스 블랙",
    price: 11900,
    length: "crew",
    pattern: "sport",
    base: "#161618",
    accent: "#EDEDE9",
    material: COTTON,
    styling: "올블랙이나 테크웨어에 선 두 개만 더한다. 블랙 스니커즈.",
  },
  {
    id: "fine-black",
    name: "파인 게이지 삭스 블랙",
    price: 14900,
    length: "crew",
    pattern: "solid",
    base: "#141416",
    accent: "#141416",
    material: FINE,
    styling: "포멀, 미니멀. 슬랙스와 구두 사이의 선을 끊지 않는다.",
  },
  {
    id: "fine-navy",
    name: "파인 게이지 삭스 네이비",
    price: 14900,
    length: "crew",
    pattern: "solid",
    base: "#182137",
    accent: "#182137",
    material: FINE,
    styling: "네이비 수트, 그레이 슬랙스, 데님. 브라운 구두와 잘 맞는다.",
  },
  {
    id: "marl-charcoal",
    name: "멜란지 울 삭스 차콜",
    price: 18900,
    length: "crew",
    pattern: "marl",
    base: "#4B4C50",
    accent: "#A3A5A9",
    material: WOOL,
    styling: "가을, 겨울. 부츠, 울 코트, 그레이 슬랙스에 질감을 더한다.",
  },
  {
    id: "marl-oat-long",
    name: "멜란지 울 롱 삭스 오트",
    price: 21900,
    length: "knee",
    pattern: "marl",
    base: "#B7A588",
    accent: "#EDE3CF",
    material: WOOL,
    styling: "부츠나 로퍼 위로 길게 올려 신는다. 스커트, 쇼츠, 브라운 계열.",
  },
  {
    id: "stripe-grey",
    name: "스트라이프 삭스 그레이",
    price: 13900,
    length: "crew",
    pattern: "stripe",
    base: "#ECEBE7",
    accent: "#6D6F74",
    material: COTTON,
    styling: "셔츠, 데님, 그레이 니트. 단정한 착장에 리듬을 준다.",
  },
  {
    id: "argyle-mono",
    name: "아가일 삭스 모노",
    price: 16900,
    length: "crew",
    pattern: "argyle",
    base: "#77787C",
    accent: "#1A1A1C",
    trim: "#DEDCD6",
    material: FINE,
    styling: "클래식을 무채색으로 정리한 무늬. 로퍼, 치노, 니트, 스커트.",
  },
  {
    id: "dot-black",
    name: "핀 도트 삭스 블랙",
    price: 14900,
    length: "crew",
    pattern: "dot",
    base: "#17171A",
    accent: "#E9E7E1",
    material: FINE,
    styling: "포멀한 착장의 작은 변주. 블랙 슬랙스, 더비 슈즈, 테일러드 재킷.",
  },
  {
    id: "ankle-white",
    name: "앵클 삭스 화이트",
    price: 8900,
    length: "ankle",
    pattern: "rib",
    base: "#F2F2EF",
    accent: "#E2E2DD",
    material: COTTON,
    styling: "양말이 보이지 않아야 할 때. 반바지, 크롭 팬츠, 러닝화.",
  },
];

export const LENGTH_LABEL: Record<SockLength, string> = {
  ankle: "앵클",
  crew: "크루",
  knee: "롱",
};

const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
export const findProduct = (id: string) => byId.get(id);

export const productImage = (p: Product) => p.photo ?? `/products/${p.id}.webp`;

export const formatWon = (n: number) => `${n.toLocaleString("ko-KR")}원`;
