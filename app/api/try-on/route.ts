import { readFile } from "node:fs/promises";
import path from "node:path";
import { toFile } from "openai";
import sharp from "sharp";
import { LENGTH_LABEL, findProduct, productImage } from "@/lib/catalog";
import { cutStrip, pasteStrip, planStrip } from "@/lib/composite";
import { IMAGE_MODEL, UserError, openai, parsePhoto, respond } from "@/lib/openai";

export const runtime = "nodejs";
export const maxDuration = 180;

const PROMPT = (length: string, shod: boolean) => `Image 1 is a photo of an adult's lower legs and ${shod ? "shoes" : "feet, without shoes"}. Image 2 is the product photo of a pair of socks.
Edit image 1 so the person is wearing the socks from image 2.
- Match the sock color, pattern, stripe placement and knit texture of image 2 exactly. Sock height: ${length}.
- ${shod ? "The socks sit naturally inside the shoes" : "Replace any socks already worn, on both feet. Keep the feet without shoes"}, with realistic folds, and the same lighting, grain and focus as image 1.
- If long trousers fully cover the ankle, let the hem ride up a few centimeters, only enough to show the socks.
- Keep everything else identical: framing, scale, pose, leg shape, trousers or skirt, shoes, floor and background. The top edge of the image must line up with the original.
- Do not add text, logos, people or objects.`;

const LENGTH_EN = {
  ankle: "just above the ankle bone",
  crew: "mid-calf",
  knee: "just below the knee",
} as const;

export function POST(req: Request) {
  return respond(async () => {
    const body = await req.json().catch(() => null);
    const product = findProduct(String(body?.productId));
    const top = Number(body?.region?.top);
    const bottom = Number(body?.region?.bottom);
    if (!product || !(top >= 0 && bottom <= 1 && bottom > top)) {
      throw new UserError("착용 이미지를 만들 수 없는 요청입니다.", 400);
    }
    const client = openai();

    const photo = await sharp(parsePhoto(body?.photo))
      .rotate()
      .jpeg({ quality: 95 })
      .toBuffer({ resolveWithObject: true });
    const strip = planStrip(photo.info.width, photo.info.height, { top, bottom });

    const [legs, sock] = await Promise.all([
      cutStrip(photo.data, strip),
      readFile(path.join(process.cwd(), "public", productImage(product))).then((file) =>
        sharp(file).resize(1024, 1024, { fit: "inside" }).png().toBuffer(),
      ),
    ]);

    const result = await client.images.edit({
      model: IMAGE_MODEL,
      image: [
        await toFile(legs, "legs.png", { type: "image/png" }),
        await toFile(sock, "socks.png", { type: "image/png" }),
      ],
      prompt: PROMPT(`${LENGTH_EN[product.length]} (${LENGTH_LABEL[product.length]})`, body.shod !== false),
      size: `${strip.size.width}x${strip.size.height}`,
      quality: "medium",
      n: 1,
    });
    const b64 = result.data?.[0]?.b64_json;
    if (!b64) throw new Error("이미지 응답이 비어 있습니다.");

    const worn = await pasteStrip(photo.data, Buffer.from(b64, "base64"), strip);
    return { image: `data:image/jpeg;base64,${worn.toString("base64")}` };
  });
}
