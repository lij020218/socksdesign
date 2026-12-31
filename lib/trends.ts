import type { SockLength, SockPattern, Source } from "./types";

interface Item {
  /** 화면과 추천 문구에 쓰는 한 문장 */
  note: string;
  source: Source;
}

export interface TrendColor extends Item {
  name: string;
  hex: string;
  season: string;
  /** 추울 때만 어울리는 색이면 true */
  coldOnly: boolean;
}

/** 함께 입는 두 색. a와 b의 순서는 상관없습니다. */
export interface TrendPair extends Item {
  a: { name: string; hex: string };
  b: { name: string; hex: string };
}

export interface TrendSock extends Item {
  pattern: SockPattern | null;
  length: SockLength | null;
}

export interface TrendReport {
  /** 조사한 날 (YYYY-MM-DD) */
  updatedAt: string;
  colors: TrendColor[];
  pairs: TrendPair[];
  socks: TrendSock[];
}

const VOGUE = "Vogue Korea";
const WGSN_SS27: Source = {
  name: "WGSN × Coloro",
  url: "https://www.wgsn.com/en/wgsn/press/press-releases/wgsn-and-coloro-reveal-colour-year-2027-luminous-blue-and-s-s-27-key",
};
const WGSN_AW26: Source = {
  name: "WGSN × Coloro",
  url: "https://fashionunited.com/news/fashion/aw26-27-transformative-teal-named-colour-of-the-year-by-wgsn-and-coloro/2024091261836",
};
const SS27 = "2027 봄여름";
const AW26 = "2026-27 가을겨울";

/**
 * 첫 자동 조사가 끝나기 전에 쓰는 기본 트렌드 (lib/trend-research.ts가 매주 새로 조사합니다).
 * 2026-12-31에 웹 검색에 인용된 기사 내용으로 정리했고, 기사 전문은 확인하지 못했습니다.
 * 아쿠아 스플래시를 뺀 hex는 공개된 값이 아니라 색 이름과 Coloro 코드로 어림한 화면용 값입니다.
 */
export const BASE_TRENDS: TrendReport = {
  updatedAt: "2026-12-31",
  colors: [
    {
      name: "아쿠아 스플래시",
      hex: "#85CED1",
      season: "2027", coldOnly: false,
      note: "팬톤이 고른 2027년 올해의 색입니다.",
      source: {
        name: "Pantone",
        url: "https://www.pantone.com/na/en-us/articles/press-releases/pantone-announces-color-of-the-year-2027-aqua-splash",
      },
    },
    { name: "루미너스 블루", hex: "#1F42B0", season: SS27, coldOnly: false, note: "WGSN과 Coloro가 고른 2027년 올해의 색입니다.", source: WGSN_SS27 },
    { name: "에너지 오렌지", hex: "#E0623A", season: SS27, coldOnly: false, note: "WGSN과 Coloro가 고른 2027 봄여름 핵심 색입니다.", source: WGSN_SS27 },
    { name: "팝 핑크", hex: "#EFA0BC", season: SS27, coldOnly: false, note: "WGSN과 Coloro가 고른 2027 봄여름 핵심 색입니다.", source: WGSN_SS27 },
    { name: "클레이", hex: "#B98A78", season: SS27, coldOnly: false, note: "WGSN과 Coloro가 고른 2027 봄여름 핵심 색입니다.", source: WGSN_SS27 },
    { name: "트랜스포머티브 틸", hex: "#265A5E", season: AW26, coldOnly: false, note: "WGSN과 Coloro가 고른 2026-27 가을겨울 핵심 색입니다.", source: WGSN_AW26 },
    { name: "프레시 퍼플", hex: "#5B3C98", season: AW26, coldOnly: false, note: "WGSN과 Coloro가 고른 2026-27 가을겨울 핵심 색입니다.", source: WGSN_AW26 },
    { name: "그린 글로", hex: "#C3D95A", season: AW26, coldOnly: false, note: "WGSN과 Coloro가 고른 2026-27 가을겨울 핵심 색입니다.", source: WGSN_AW26 },
    {
      name: "스카이 블루",
      hex: "#A9C8E6",
      season: AW26,
      coldOnly: false,
      note: "브라운, 그레이, 블랙과 두루 어울리는 새로운 뉴트럴입니다.",
      source: {
        name: VOGUE,
        url: "https://www.vogue.co.kr/2026/09/02/%EB%82%A8%EC%9D%80-%ED%95%9C-%ED%95%B4%EB%8A%94-%EC%9D%B4-%EC%BB%AC%EB%9F%AC-7%EA%B0%9C%EB%A7%8C-%EC%95%8C%EC%95%84%EB%91%90%EB%A9%B4-%EB%81%9D%EC%9E%85%EB%8B%88%EB%8B%A4",
      },
    },
    {
      name: "레드",
      hex: "#B01620",
      season: "2026 겨울", coldOnly: true,
      note: "어두운 겨울옷에서 가장 눈에 띄는 양말 색입니다.",
      source: { name: "우먼센스", url: "https://www.womansense.co.kr/news/articleView.html?idxno=63609" },
    },
  ],
  pairs: [
    {
      a: { name: "베이비 블루", hex: "#A9C8E6" },
      b: { name: "레드", hex: "#B01620" },
      note: "예전에는 피하던 베이비 블루와 레드가 새로운 공식으로 자리 잡았습니다.",
      source: {
        name: VOGUE,
        url: "https://www.vogue.co.kr/2026/07/07/2026%EB%85%84-%EC%83%89-%EC%A1%B0%ED%95%A9-%EC%83%81%EC%8B%9D%EC%9D%B4-%EC%99%84%EC%A0%84%ED%9E%88-%EB%B0%94%EB%80%8C%EC%97%88%EC%8A%B5%EB%8B%88%EB%8B%A4/",
      },
    },
    {
      a: { name: "스카이 블루", hex: "#A9C8E6" },
      b: { name: "초콜릿 브라운", hex: "#452D24" },
      note: "스카이 블루는 새로운 뉴트럴이 되었고, 그 옆자리는 초콜릿 브라운입니다.",
      source: {
        name: VOGUE,
        url: "https://www.vogue.co.kr/2026/09/02/%EB%82%A8%EC%9D%80-%ED%95%9C-%ED%95%B4%EB%8A%94-%EC%9D%B4-%EC%BB%AC%EB%9F%AC-7%EA%B0%9C%EB%A7%8C-%EC%95%8C%EC%95%84%EB%91%90%EB%A9%B4-%EB%81%9D%EC%9E%85%EB%8B%88%EB%8B%A4",
      },
    },
    {
      a: { name: "그린", hex: "#1E4A34" },
      b: { name: "핑크", hex: "#EFA3BF" },
      note: "2027년까지 자주 입게 될 조합으로 그린과 핑크가 꼽힙니다.",
      source: {
        name: VOGUE,
        url: "https://www.vogue.co.kr/2026/09/21/2027%EB%85%84%EA%B9%8C%EC%A7%80-%EB%B8%94%EB%9E%99-%EC%95%A4-%ED%99%94%EC%9D%B4%ED%8A%B8%EB%B3%B4%EB%8B%A4-%EC%9E%90%EC%A3%BC-%EC%9E%85%EA%B2%8C-%EB%90%A0-%EC%BB%AC%EB%9F%AC-%EC%A1%B0%ED%95%A9/",
      },
    },
    {
      a: { name: "브라운", hex: "#5F4030" },
      b: { name: "레드", hex: "#B01620" },
      note: "차분한 브라운이 선명한 레드를 받쳐줍니다. 브라운 로퍼에 레드 삭스를 권합니다.",
      source: {
        name: "W Korea",
        url: "https://www.wkorea.com/2026/11/19/%EB%A7%A4%EC%9D%BC-%EC%8B%A0%EB%8A%94-%ED%8F%89%EB%B2%94%ED%95%9C-%EB%A1%9C%ED%8D%BC%EA%B0%80-%EB%8B%AC%EB%9D%BC-%EB%B3%B4%EC%9D%B4%EB%8A%94-%EC%9D%B4%EC%9C%A0%EB%8A%94-%EC%97%AC%EA%B8%B0/",
      },
    },
    {
      a: { name: "버건디", hex: "#571420" },
      b: { name: "그린", hex: "#1E4A34" },
      note: "버건디 룩에 그린 양말을 더하는 겨울 배색입니다.",
      source: {
        name: "Allure Korea",
        url: "https://www.allurekorea.com/2025/11/12/2026-%ED%8A%B8%EB%A0%8C%EB%93%9C-%EC%BB%AC%EB%9F%AC%EB%A1%9C-%EA%B2%A8%EC%9A%B8-%EC%8A%A4%ED%83%80%EC%9D%BC%EB%A7%81%ED%95%98%EB%8A%94-%EB%B0%A9%EB%B2%95-4/",
      },
    },
    {
      a: { name: "브라운", hex: "#5F4030" },
      b: { name: "머스터드", hex: "#BE8A1E" },
      note: "브라운 로퍼에 머스터드 삭스를 더하면 따뜻하고 빈티지한 인상이 됩니다.",
      source: {
        name: VOGUE,
        url: "https://www.vogue.co.kr/2025/10/24/%EC%96%91%EB%A7%90%EC%97%90-%EB%A1%9C%ED%8D%BC-%EC%99%84%EB%B2%BD%ED%95%9C-%EC%A7%9D%EA%BF%8D%EC%9D%84-%EC%95%8C%EB%A0%A4%EB%93%9C%EB%A6%BD%EB%8B%88%EB%8B%A4/",
      },
    },
    {
      a: { name: "민트", hex: "#9AD3BC" },
      b: { name: "버터 옐로", hex: "#F1E0A0" },
      note: "연한 색끼리 부딪히던 민트와 버터 옐로도 이제 한 벌로 입습니다.",
      source: {
        name: VOGUE,
        url: "https://www.vogue.co.kr/2026/07/07/2026%EB%85%84-%EC%83%89-%EC%A1%B0%ED%95%A9-%EC%83%81%EC%8B%9D%EC%9D%B4-%EC%99%84%EC%A0%84%ED%9E%88-%EB%B0%94%EB%80%8C%EC%97%88%EC%8A%B5%EB%8B%88%EB%8B%A4/",
      },
    },
  ],
  socks: [
    {
      pattern: "argyle",
      length: null,
      note: "올겨울 클래식 양말로 아가일이 돌아왔습니다.",
      source: {
        name: VOGUE,
        url: "https://www.vogue.co.kr/2026/11/16/%EC%A7%80%EA%B8%88-%EC%98%B7-%EC%9E%98-%EC%9E%85%EB%8A%94-%EC%82%AC%EB%9E%8C%EB%93%A4%EC%9D%B4-%EC%84%A0%ED%83%9D%ED%95%98%EB%8A%94-%EC%9D%98%EC%99%B8%EC%9D%98-%EC%96%91%EB%A7%90",
      },
    },
  ],
};
