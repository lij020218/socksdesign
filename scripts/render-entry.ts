import { PRODUCTS, findProduct } from "../lib/catalog";
import { SAMPLES } from "../lib/samples";
import { createStudio, type Framing, type Worn } from "../lib/sock3d";
import type { SockLook } from "../lib/types";

const BACKDROP = "#ebebe9";

function shoot(framing: Framing, look: SockLook, worn: Worn | undefined, w: number, h: number) {
  const canvas = document.createElement("canvas");
  const studio = createStudio(canvas, framing);
  studio.show(look, worn);
  studio.resize(w, h, 2);
  studio.render();
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const x = out.getContext("2d")!;
  x.fillStyle = BACKDROP;
  x.fillRect(0, 0, w, h);
  x.imageSmoothingQuality = "high";
  x.drawImage(canvas, 0, 0, w, h);
  studio.dispose();
  return out.toDataURL("image/webp", 0.9);
}

Object.assign(window, {
  jobs: [
    ...PRODUCTS.filter((p) => !p.photo).map((p) => `products/${p.id}`),
    ...SAMPLES.map((l) => `looks/${l.id}`),
  ],
  run(job: string) {
    const [kind, id] = job.split("/");
    if (kind === "products") return shoot("packshot", findProduct(id)!, undefined, 1200, 1500);
    const { picks, outfit } = SAMPLES.find((l) => l.id === id)!;
    return shoot("worn", findProduct(picks[0].productId)!, outfit.bottom, 1200, 1600);
  },
});
