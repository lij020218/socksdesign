import type { BottomType, ShoeType, SockLength, SockLook } from "./types";

/**
 * 양말을 SVG 문자열로 그립니다. 브라우저(카드, 착용 일러스트)와
 * 서버(착용 합성에 넘기는 상품 참조 이미지)가 같은 그림을 씁니다.
 */

const HEX = /^#[0-9a-f]{6}$/i;
export const safeHex = (v: string, fallback: string) =>
  HEX.test(v) ? v : fallback;

function mix(hex: string, target: string, t: number) {
  const ch = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  return (
    "#" +
    [1, 3, 5]
      .map((i) =>
        Math.round(ch(hex, i) * (1 - t) + ch(target, i) * t)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
const darker = (hex: string, t = 0.2) => mix(hex, "#1a1020", t);
const lighter = (hex: string, t = 0.2) => mix(hex, "#ffffff", t);

/** 결정적 난수. 서버와 브라우저의 그림이 같아야 합니다. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function patternDef(id: string, look: SockLook): string {
  const { accent: a, base: b } = look;
  const p = (w: number, h: number, body: string) =>
    `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>`;
  switch (look.pattern) {
    case "rib":
      return p(9, 9, `<rect x="0" width="2.6" height="9" fill="${a}"/>`);
    case "stripe":
      return p(26, 26, `<rect width="26" height="12" fill="${a}"/>`);
    case "dot":
      return p(
        26,
        26,
        `<circle cx="6.5" cy="6.5" r="3.6" fill="${a}"/><circle cx="19.5" cy="19.5" r="3.6" fill="${a}"/>`,
      );
    case "check":
      return p(
        24,
        24,
        `<rect width="12" height="24" fill="${a}" opacity=".5"/><rect width="24" height="12" fill="${a}" opacity=".5"/>`,
      );
    case "argyle":
      return p(
        44,
        60,
        `<path d="M22 0 44 30 22 60 0 30Z" fill="${a}" opacity=".9"/><path d="M0 0 44 60M44 0 0 60" stroke="${lighter(b, 0.55)}" stroke-width="1.4" stroke-dasharray="4 3" fill="none"/>`,
      );
    case "heart": {
      const heart = (x: number, y: number) =>
        `<path transform="translate(${x} ${y})" d="M0 9C-9 3-8-4-3.6-4-1.4-4 0-2 0-1 0-2 1.4-4 3.6-4 8-4 9 3 0 9Z" fill="${a}"/>`;
      return p(40, 44, heart(10, 9) + heart(30, 31));
    }
    case "marl": {
      const r = rng(97);
      let flecks = "";
      for (let i = 0; i < 90; i++) {
        const x = (r() * 58).toFixed(1);
        const y = (r() * 58).toFixed(1);
        flecks += `<rect x="${x}" y="${y}" width="1.8" height="${(2 + r() * 5).toFixed(1)}" rx=".9" fill="${a}" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`;
      }
      return p(60, 60, flecks);
    }
    default:
      return p(9, 9, "");
  }
}

/** 니트 짜임 결 */
const knitDef = (id: string) =>
  `<pattern id="${id}" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M0 .6 2.5 3 5 .6" fill="none" stroke="#1a1020" stroke-opacity=".09" stroke-width=".9"/></pattern>`;

const cuffDef = (id: string, color: string) =>
  `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${color}"/><rect width="2" height="6" fill="${darker(color, 0.14)}"/></pattern>`;

function sportLines(look: SockLook, y: number, width: number) {
  if (look.pattern !== "sport") return "";
  return `<rect x="0" y="${y}" width="${width}" height="10" fill="${look.accent}"/><rect x="0" y="${y + 18}" width="${width}" height="10" fill="${look.accent}"/>`;
}

/* ───────────────────────── 상품 그림 ───────────────────────── */

const FLAT_TOP: Record<SockLength, number> = { ankle: 168, crew: 74, knee: 14 };

function flatPath(top: number) {
  return `M64 ${top + 6}Q64 ${top} 70 ${top}H146Q152 ${top} 152 ${top + 6}V214C152 232 160 242 174 251L236 291C264 309 262 350 228 355 212 357 198 352 186 344L92 285C70 271 61 254 62 232Z`;
}

/** 평평하게 놓은 양말 한 켤레 */
export function flatSockSvg(look: SockLook, uid: string): string {
  const top = FLAT_TOP[look.length];
  const trim = look.trim ?? look.base;
  const d = flatPath(top);
  const line = darker(look.base, 0.3);
  const id = (s: string) => `${uid}-${s}`;
  const sock = `<g clip-path="url(#${id("clip")})">
    <rect width="290" height="370" fill="${look.base}"/>
    <rect width="290" height="370" fill="url(#${id("pat")})"/>
    <path d="M56 214C92 212 112 236 96 266 90 278 78 284 66 284L50 270V214Z" fill="${trim}"/>
    <path d="M206 262C188 286 186 322 200 366H290V262Z" fill="${trim}"/>
    <path d="M58 214C94 212 114 236 97 267M206 262C188 286 186 322 200 362" fill="none" stroke="${darker(trim, 0.28)}" stroke-width="1.2" stroke-dasharray="3 2.4" opacity=".7"/>
    <rect width="290" height="${top + 24}" fill="url(#${id("cuff")})"/>
    <rect y="${top + 24}" width="290" height="1.4" fill="${darker(trim, 0.3)}" opacity=".5"/>
    ${sportLines(look, top + 34, 290)}
    <rect width="290" height="370" fill="url(#${id("knit")})"/>
    <path d="${d}" fill="none" stroke="#1a1020" stroke-opacity=".12" stroke-width="13"/>
  </g><path d="${d}" fill="none" stroke="${line}" stroke-opacity=".55" stroke-width="1.4"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 380" width="100%" height="100%" aria-hidden="true">
  <defs>${patternDef(id("pat"), look)}${knitDef(id("knit"))}${cuffDef(id("cuff"), trim)}<clipPath id="${id("clip")}"><path d="${d}"/></clipPath></defs>
  <g transform="translate(46 -6) rotate(4 150 180)">${sock}</g><g transform="translate(0 8)">${sock}</g></svg>`;
}

/* ───────────────────────── 착용 일러스트 ───────────────────────── */

const LEG =
  "M126 -10C112 70 108 128 124 206 134 256 141 292 139 334 136 354 129 366 129 390 129 420 146 430 178 430H304C332 430 334 404 310 392 274 376 238 358 227 326 216 286 217 236 222 184 228 120 230 60 226 -10Z";

const WORN_TOP: Record<SockLength, number> = { ankle: 312, crew: 212, knee: 60 };
const HEM: Record<BottomType, number> = {
  long: 262,
  cropped: 206,
  shorts: 26,
  skirt: 26,
};

function shoeSvg(type: ShoeType, hex: string) {
  const c = safeHex(hex, "#f4f4f0");
  const edge = darker(c, 0.38);
  const s = `stroke="${edge}" stroke-width="1.6" stroke-linejoin="round"`;
  switch (type) {
    case "loafers":
      return `<path d="M127 376C124 398 122 420 124 436H336C344 418 330 400 304 391 284 385 262 378 246 370 226 386 196 392 170 388 152 385 138 381 127 376Z" fill="${c}" ${s}/>
        <path d="M222 383C236 392 258 398 282 397L298 389C280 383 262 377 246 370Z" fill="${darker(c, 0.16)}"/><path d="M216 386C236 402 264 408 296 402" fill="none" stroke="${edge}" stroke-width="2"/>
        <path d="M121 436H338V444H190L184 456H121Z" fill="${darker(c, 0.6)}"/>`;
    case "boots":
      return `<path d="M124 292C126 330 120 380 122 434H338C346 412 328 396 298 388 262 378 240 356 234 326L234 292C200 300 158 300 124 292Z" fill="${c}" ${s}/>
        <path d="M124 292C158 300 200 300 234 292" fill="none" stroke="${edge}" stroke-width="3"/>
        <path d="M168 300 176 372H208L212 300Z" fill="${darker(c, 0.3)}" opacity=".8"/>
        <path d="M120 434H340V446H196L190 458H120Z" fill="${darker(c, 0.6)}"/>`;
    case "sandals":
      return `<path d="M196 350C222 372 256 384 286 388L274 432H222C228 402 216 376 190 362Z" fill="${c}" ${s}/>
        <path d="M130 372C146 384 160 392 172 432H152C146 404 138 392 128 388Z" fill="${c}" ${s}/>
        <path d="M118 428H336C344 428 344 450 334 450H124C114 450 112 428 118 428Z" fill="${darker(c, 0.45)}"/>`;
    default:
      return `<path d="M126 348C120 376 119 410 122 434H340C348 412 334 398 312 389 284 374 256 362 240 342 224 356 206 364 184 364 160 364 142 358 126 348Z" fill="${c}" ${s}/>
        <path d="M296 389C286 402 284 418 288 434H340C348 412 334 398 306 391Z" fill="${darker(c, 0.07)}" stroke="${edge}" stroke-opacity=".5" stroke-width="1.2"/>
        <path d="M122 390C140 394 152 408 154 434H122Z" fill="${darker(c, 0.12)}"/>
        <path d="M238 364 222 378M252 374 236 388M267 382 252 397" stroke="${lighter(edge, 0.1)}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M118 432H344C350 432 348 454 338 454H126C116 454 114 432 118 432Z" fill="${lighter(c, 0.75)}" ${s}/>`;
  }
}

function bottomSvg(type: BottomType, hex: string) {
  const c = safeHex(hex, "#3d4a63");
  const y = HEM[type];
  const edge = darker(c, 0.3);
  if (type === "long" || type === "cropped") {
    return `<path d="M92 -10V-400H262V-10L254 ${y}Q176 ${y + 10} 104 ${y}Z" fill="${c}" stroke="${edge}" stroke-width="1.6"/>
      <path d="M104 ${y - 12}Q176 ${y - 2} 254 ${y - 12}" fill="none" stroke="${edge}" stroke-width="1.3" stroke-dasharray="5 3"/>
      <path d="M196 -400V-10C190 80 196 160 202 ${y - 14}" fill="none" stroke="${edge}" stroke-opacity=".45" stroke-width="2"/>`;
  }
  return `<path d="M84 -400H272L270 ${y}Q176 ${y + 10} 86 ${y}Z" fill="${c}" stroke="${edge}" stroke-width="1.6"/>`;
}

export interface WornInput {
  look: SockLook;
  bottom: { type: BottomType; hex: string };
  shoes: { type: ShoeType; hex: string };
}

/** 하의, 양말, 신발을 함께 그린 착용 일러스트 */
export function wornSvg({ look, bottom, shoes }: WornInput, uid: string) {
  const id = (s: string) => `${uid}-${s}`;
  const top = WORN_TOP[look.length];
  const trim = look.trim ?? look.base;
  const skin = "#E8B99A";
  // 바지에 가려지는 길이면 줄무늬를 밑단 아래로 내려 실제로 보이게 합니다.
  const lines = Math.max(top + 34, HEM[bottom.type] + 14);
  const leg = `<path d="${LEG}" fill="${skin}"/>
    <g clip-path="url(#${id("clip")})">
      <rect y="${top}" width="400" height="300" fill="${look.base}"/>
      <rect y="${top}" width="400" height="300" fill="url(#${id("pat")})"/>
      <rect y="${top}" width="400" height="22" fill="url(#${id("cuff")})"/>
      ${sportLines(look, lines, 400)}
      <rect y="${top}" width="400" height="300" fill="url(#${id("knit")})"/>
      <rect y="${top}" width="400" height="1.6" fill="${darker(trim, 0.35)}"/>
      <path d="${LEG}" fill="none" stroke="#1a1020" stroke-opacity=".13" stroke-width="20"/>
    </g>
    ${shoeSvg(shoes.type, shoes.hex)}
    ${bottomSvg(bottom.type, bottom.hex)}`;
  const skirt =
    bottom.type === "skirt"
      ? `<path d="M130 -400H382L486 44Q262 74 22 44Z" fill="${safeHex(bottom.hex, "#3d4a63")}"/>`
      : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs>${patternDef(id("pat"), look)}${knitDef(id("knit"))}${cuffDef(id("cuff"), trim)}<clipPath id="${id("clip")}"><path d="${LEG}"/></clipPath></defs>
  <ellipse cx="262" cy="470" rx="216" ry="13" fill="#1a1020" opacity=".12"/>
  <g transform="translate(130 -6)">${leg}</g>
  <g transform="translate(-20 14)">${leg}</g>${skirt}</svg>`;
}
