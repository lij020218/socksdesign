import type { OutfitReading } from "./types";

/** 사진 없이 결과 화면을 볼 수 있는 예시 착장 */
export const SAMPLES: { label: string; reading: OutfitReading }[] = [
  {
    label: "연청 데님에 흰 스니커즈",
    reading: {
      headline: "맑은 날의 데님",
      summary: "연청 데님과 흰 스니커즈가 만나 가볍고 시원한 착장이에요.",
      palette: [
        { name: "연청", hex: "#8FB0D0" },
        { name: "화이트", hex: "#F7F6F1" },
      ],
      bottom: { type: "cropped", hex: "#8FB0D0" },
      shoes: { type: "sneakers", hex: "#F7F6F1" },
      picks: [
        {
          productId: "sky-stripe",
          reason: "데님의 하늘색을 줄무늬로 한 번 더 받아서 바지와 스니커즈가 자연스럽게 이어져요.",
        },
        {
          productId: "cream-rib",
          reason: "흰 스니커즈보다 살짝 따뜻한 크림색이라 발목이 부드러워 보여요.",
        },
        {
          productId: "navy-red-sport",
          reason: "파란 데님 아래로 빨간 두 줄이 보이면 심심하지 않아요.",
        },
      ],
    },
  },
  {
    label: "그레이 스커트에 로퍼",
    reading: {
      headline: "단정한 그레이 무드",
      summary: "차분한 그레이 스커트에 갈색 로퍼로 클래식하게 마무리한 착장이에요.",
      palette: [
        { name: "그레이", hex: "#8B8E96" },
        { name: "브라운", hex: "#4F2E1F" },
      ],
      bottom: { type: "skirt", hex: "#8B8E96" },
      shoes: { type: "loafers", hex: "#4F2E1F" },
      picks: [
        {
          productId: "burgundy-rib",
          reason: "갈색 로퍼와 이어지는 깊은 버건디라 회색 스커트에 색이 하나 생겨요.",
        },
        {
          productId: "cream-rib",
          reason: "스커트와 로퍼 사이를 밝게 띄워줘서 전체가 가벼워져요.",
        },
        {
          productId: "forest-argyle",
          reason: "로퍼의 클래식한 느낌을 아가일 무늬로 끝까지 밀어붙인 조합이에요.",
        },
      ],
    },
  },
  {
    label: "블랙 슬랙스에 더비",
    reading: {
      headline: "군더더기 없는 블랙",
      summary: "블랙 슬랙스와 검은 구두로 선이 길게 떨어지는 착장이에요.",
      palette: [
        { name: "블랙", hex: "#25262B" },
        { name: "차콜", hex: "#4A4C53" },
      ],
      bottom: { type: "long", hex: "#25262B" },
      shoes: { type: "loafers", hex: "#1D1D20" },
      picks: [
        {
          productId: "black-fine",
          reason: "슬랙스부터 구두까지 검은 선이 끊기지 않아 가장 깔끔해요.",
        },
        {
          productId: "charcoal-marl",
          reason: "같은 무채색이지만 멜란지 결이 있어서 앉았을 때 은근히 보여요.",
        },
        {
          productId: "ink-dot",
          reason: "걸을 때만 살짝 보이는 도트라 격식을 지키면서 재미를 줄 수 있어요.",
        },
      ],
    },
  },
];
