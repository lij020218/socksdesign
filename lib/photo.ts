import type { Box, LegRegion } from "./types";

const MAX_SIDE = 1536;

/**
 * 사진을 필요한 만큼 자르고 줄여 JPEG로 바꿉니다.
 * 다시 그리는 과정에서 위치 정보 등 메타데이터가 빠집니다.
 */
export async function preparePhoto(file: Blob, box: Box = { left: 0, top: 0, right: 1, bottom: 1 }): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const x = box.left * bitmap.width;
  const y = box.top * bitmap.height;
  const w = (box.right - box.left) * bitmap.width;
  const h = (box.bottom - box.top) * bitmap.height;
  const scale = Math.min(1, MAX_SIDE / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, x, y, w, h, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.88);
}

const size = async (file: Blob) => {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const { width, height } = bitmap;
  bitmap.close();
  return { width, height };
};

/** 가운데(cx)를 맞춰 폭을 정하고, 사진 밖으로 나가면 안쪽으로 밉니다. */
function around(cx: number, width: number, top: number, bottom: number): Box {
  const w = Math.min(1, width);
  const left = Math.min(1 - w, Math.max(0, cx - w / 2));
  return { left, right: left + w, top: Math.max(0, top), bottom: Math.min(1, bottom) };
}

/** 멀리서 찍은 사진도 양말이 보이도록 사람 둘레만 남깁니다. */
export async function frameOnPerson(file: Blob, p: Box): Promise<Box> {
  const { width, height } = await size(file);
  const h = p.bottom - p.top;
  const top = p.top - h * 0.08;
  const bottom = p.bottom + h * 0.08;
  const portrait = ((bottom - top) * height * 0.75) / width;
  return around((p.left + p.right) / 2, Math.max(portrait, (p.right - p.left) * 1.3), top, bottom);
}

/** 원본에서 잰 세로 범위를 자른 사진 기준으로 옮깁니다. */
export function regionIn(box: Box, r: LegRegion): LegRegion {
  const at = (v: number) => Math.min(1, Math.max(0, (v - box.top) / (box.bottom - box.top)));
  return { top: at(r.top), bottom: at(r.bottom) };
}

/** 발목 둘레를 크게 자른 이미지 */
export async function closeUp(image: string, region: LegRegion, center: number): Promise<string> {
  const file = await (await fetch(image)).blob();
  const { width, height } = await size(file);
  const span = region.bottom - region.top;
  const top = Math.max(0, region.top - span * 0.15);
  const bottom = Math.min(1, region.bottom + span * 0.15);
  return preparePhoto(file, around(center, ((bottom - top) * height * 1.1) / width, top, bottom));
}

export async function postJson<T>(url: string, body: unknown, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    throw new Error(data?.error ?? "결과를 받지 못했습니다. 다시 시도해 주세요.");
  }
  return data as T;
}
