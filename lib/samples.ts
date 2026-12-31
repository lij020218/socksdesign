import type { OutfitReading } from "./types";

export interface Look {
  id: string;
  label: string;
  reading: OutfitReading;
}

/** 사진 없이 결과 화면을 볼 수 있는 예시 룩. 이미지는 public/looks/{id}.webp */
export const LOOKS: Look[] = [
  {
    id: "black-slacks",
    label: "블랙 슬랙스",
    reading: {
      headline: "블랙 와이드 슬랙스",
      summary: "검은 선 하나로 곧게 떨어지는 착장입니다.",
      palette: [
        { name: "블랙", hex: "#1D1E22" },
        { name: "차콜", hex: "#4A4C53" },
      ],
      bottom: { type: "long", hex: "#1D1E22" },
      picks: [
        {
          productId: "rib-red",
          reason: "검은 밑단 아래로 붉은색이 한 뼘만 보여 착장의 유일한 색이 됩니다.",
        },
        {
          productId: "fine-black",
          reason: "슬랙스에서 발끝까지 이어지는 검은 선을 끊지 않습니다.",
        },
        {
          productId: "dot-black",
          reason: "걸을 때만 드러나는 작은 도트가 격식을 지키면서 변화를 줍니다.",
        },
      ],
    },
  },
  {
    id: "grey-skirt",
    label: "그레이 스커트",
    reading: {
      headline: "그레이 울 스커트",
      summary: "채도를 뺀 그레이로 차분하게 정리한 착장입니다.",
      palette: [
        { name: "그레이", hex: "#77797F" },
        { name: "라이트 그레이", hex: "#C9C9C6" },
      ],
      bottom: { type: "skirt", hex: "#77797F" },
      picks: [
        {
          productId: "sport-white",
          reason: "단정한 스커트에 스포츠 삭스를 섞어 긴장을 풀어줍니다.",
        },
        {
          productId: "rib-ecru",
          reason: "차가운 그레이에 따뜻한 에크루를 더해 인상을 부드럽게 합니다.",
        },
        {
          productId: "argyle-mono",
          reason: "클래식한 스커트의 인상을 무채색 아가일로 끝까지 밀고 갑니다.",
        },
      ],
    },
  },
  {
    id: "raw-denim",
    label: "로 데님",
    reading: {
      headline: "크롭 로 데님",
      summary: "짙은 인디고 데님을 짧게 끊어 발목을 드러낸 착장입니다.",
      palette: [
        { name: "인디고", hex: "#25324A" },
      ],
      bottom: { type: "cropped", hex: "#25324A" },
      picks: [
        {
          productId: "rib-ecru",
          reason: "짙은 인디고와 대비되면서도 흰색보다 부드럽게 이어집니다.",
        },
        {
          productId: "marl-charcoal",
          reason: "데님의 거친 표면과 울 멜란지의 질감이 자연스럽게 맞습니다.",
        },
        {
          productId: "stripe-grey",
          reason: "짧은 밑단 아래로 스트라이프가 온전히 보여 발목에 시선이 갑니다.",
        },
      ],
    },
  },
];
