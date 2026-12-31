import OpenAI from "openai";

export const VISION_MODEL = process.env.OPENAI_VISION_MODEL || "gpt-5.4";
export const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || "gpt-image-2";

/** 사용자에게 그대로 보여도 되는 오류 */
export class UserError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export function openai() {
  if (!process.env.OPENAI_API_KEY) {
    console.error("OPENAI_API_KEY 환경변수가 없습니다.");
    throw new UserError(
      "AI 연결이 아직 준비되지 않았습니다. 아래 룩은 바로 볼 수 있습니다.",
      503,
    );
  }
  return new OpenAI();
}

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export function parsePhoto(value: unknown): Buffer {
  const m =
    typeof value === "string" &&
    value.length < MAX_IMAGE_BYTES * 1.4 &&
    /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(value);
  if (!m) throw new UserError("사진을 읽지 못했습니다. 다른 사진을 올려 주세요.", 400);
  return Buffer.from(m[1], "base64");
}

export const photoUrl = (photo: Buffer) => `data:image/jpeg;base64,${photo.toString("base64")}`;

/** 사진 한 장과 글을 주고 정해진 모양의 JSON을 받습니다. */
export async function ask<T>(
  name: string,
  system: string,
  text: string,
  image: { url: string; detail: "high" | "low" },
  schema: Record<string, unknown>,
): Promise<T> {
  const completion = await openai().chat.completions.create({
    model: VISION_MODEL,
    messages: [
      { role: "system", content: system },
      {
        role: "user",
        content: [
          { type: "text", text },
          { type: "image_url", image_url: image },
        ],
      },
    ],
    response_format: { type: "json_schema", json_schema: { name, strict: true, schema } },
  });
  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new UserError("이 사진으로는 추천하기 어렵습니다. 다른 사진을 올려 주세요.", 422);
  }
  return JSON.parse(content) as T;
}

/** 라우트 공통 오류 처리. 내부 오류 내용은 로그에만 남깁니다. */
export async function respond(run: () => Promise<unknown>) {
  try {
    return Response.json(await run());
  } catch (err) {
    if (err instanceof UserError) {
      return Response.json({ error: err.message }, { status: err.status });
    }
    console.error(err);
    if (err instanceof OpenAI.RateLimitError) {
      return Response.json(
        { error: "지금 요청이 많습니다. 잠시 뒤 다시 시도해 주세요." },
        { status: 429 },
      );
    }
    return Response.json(
      { error: "결과를 만들지 못했습니다. 다시 시도해 주세요." },
      { status: 502 },
    );
  }
}
