import { fullName } from "@/lib/catalog";
import { lch } from "@/lib/color";
import { keyColor } from "@/lib/match";
import { GARMENT_PARTS, type Garment, type Pairing, type Product } from "@/lib/types";

const ink = (hex: string) => (lch(hex).l > 0.62 ? "#0b0b0c" : "#fff");

/** 착장의 색을 입은 순서대로 쌓고, 하의와 신발 사이에 양말 색을 끼워 보여줍니다. */
export function ColorStack({ garments, sock, pairing }: { garments: Garment[]; sock: Product; pairing: Pairing }) {
  const sorted = [...garments].sort((a, b) => GARMENT_PARTS.indexOf(a.part) - GARMENT_PARTS.indexOf(b.part));
  const above = sorted.filter((g) => g.part !== "shoes").slice(-4);
  const shoes = sorted.filter((g) => g.part === "shoes").slice(0, 1);
  const band = (g: Garment) => (
    <li key={g.part + g.name} style={{ background: g.hex, color: ink(g.hex) }}>
      {g.name}
    </li>
  );
  const color = keyColor(sock);
  return (
    <ul className="stack" aria-label="착장과 양말의 색 조합">
      {above.map(band)}
      <li className="stack-sock" style={{ background: color, color: ink(color) }}>
        <strong>{fullName(sock)}</strong>
        <span>{pairing.label}</span>
      </li>
      {shoes.map(band)}
    </ul>
  );
}
