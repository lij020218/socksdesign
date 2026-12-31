/** OpenAI 구조화 출력(strict)에 쓰는 JSON 스키마 도우미 */
export const str = { type: "string" } as const;
export const num = { type: "number" } as const;
export const bool = { type: "boolean" } as const;
export const hex = { type: "string", description: "#RRGGBB" } as const;
export const obj = (properties: Record<string, unknown>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
export const arr = (items: unknown) => ({ type: "array", items });
export const oneOf = (values: readonly string[]) => ({ type: "string", enum: values });
export const orNull = (values: readonly string[]) => ({ type: ["string", "null"], enum: [...values, null] });

export const isHex = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
