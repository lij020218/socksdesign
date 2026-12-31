import sharp from "sharp";
import type { LegRegion } from "./types";

/**
 * 착용 합성은 사진 전체가 아니라 다리 아래쪽 띠만 AI에 맡깁니다.
 * 얼굴과 상의는 AI로 보내지 않고, 결과에서도 원본 픽셀을 그대로 유지합니다.
 */
export interface Strip {
  top: number;
  height: number;
  width: number;
  photoHeight: number;
  /** AI에 요청할 크기. 16의 배수 */
  size: { width: number; height: number };
}

const TARGET_PIXELS = 1_250_000;
const to16 = (n: number) => Math.max(16, Math.round(n / 16) * 16);
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function planStrip(width: number, photoHeight: number, region: LegRegion): Strip {
  const pad = 0.04 * photoHeight;
  let top = region.top * photoHeight - pad;
  let bottom = region.bottom * photoHeight + pad;
  // 너무 납작한 띠는 AI가 다루기 어려워 가로의 절반까지 위로 넓힙니다.
  const minHeight = Math.min(photoHeight, width * 0.5);
  if (bottom - top < minHeight) top = bottom - minHeight;
  top = Math.round(clamp(top, 0, photoHeight - 1));
  bottom = Math.round(clamp(Math.max(bottom, top + minHeight), top + 1, photoHeight));
  const height = bottom - top;
  const scale = Math.sqrt(TARGET_PIXELS / (width * height));
  return {
    top,
    height,
    width,
    photoHeight,
    size: { width: to16(width * scale), height: to16(height * scale) },
  };
}

export function cutStrip(photo: Buffer, s: Strip) {
  return sharp(photo)
    .extract({ left: 0, top: s.top, width: s.width, height: s.height })
    .resize(s.size.width, s.size.height, { fit: "fill" })
    .png()
    .toBuffer();
}

/** 편집된 띠를 원본에 되붙이고 위아래 경계를 부드럽게 섞습니다. */
export async function pasteStrip(photo: Buffer, edited: Buffer, s: Strip) {
  const feather = 12;
  const endsAtBottom = s.top + s.height >= s.photoHeight - 1;
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${s.width}" height="${s.height}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="${s.top === 0 ? 1 : 0}"/><stop offset="${feather}%" stop-color="#fff"/>
      <stop offset="${100 - feather / 2}%" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="${endsAtBottom ? 1 : 0}"/>
    </linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`,
  );
  const strip = await sharp(edited)
    .resize(s.width, s.height, { fit: "fill" })
    .ensureAlpha()
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();
  return sharp(photo)
    .composite([{ input: strip, left: 0, top: s.top }])
    .jpeg({ quality: 88 })
    .toBuffer();
}
