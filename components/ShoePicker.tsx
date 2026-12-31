"use client";

import { useState } from "react";
import { SHOES, SHOE_COLORS, type ShoeChoice } from "@/lib/shoes";

interface Props {
  photo: string;
  /** 사진에 신발이 보였는지 */
  seen: boolean;
  onDone: (choice: ShoeChoice) => void;
}

export function ShoePicker({ photo, seen, onDone }: Props) {
  const [type, setType] = useState<(typeof SHOES)[number]["type"] | null>(null);
  const [color, setColor] = useState<(typeof SHOE_COLORS)[number] | null>(null);

  return (
    <main className="result ask">
      <section className="stage">
        <img className="stage-photo" src={photo} alt="올린 착장 사진" />
      </section>
      <div className="info">
        <header className="reading">
          <h1>어떤 신발을 신나요?</h1>
          <p>
            {seen
              ? "바꿔 신을 신발을 알려주시면 양말을 다시 골라드립니다."
              : "사진에 신발이 보이지 않습니다. 알려주시면 신발까지 맞춰 골라드립니다."}
          </p>
        </header>
        <div className="shoes">
          <div className="shoe-types" role="group" aria-label="신발 종류">
            {SHOES.map((s) => (
              <button key={s.type} aria-pressed={type === s.type} onClick={() => setType(s.type)}>
                {s.label}
              </button>
            ))}
          </div>
          <div className="shoe-colors" role="group" aria-label="신발 색">
            {SHOE_COLORS.map((c) => (
              <button key={c.name} aria-pressed={color === c} onClick={() => setColor(c)}>
                <span style={{ background: c.hex }} />
                {c.name}
              </button>
            ))}
          </div>
        </div>
        <div className="info-foot">
          <button className="btn" disabled={!type || !color} onClick={() => onDone({ type: type!, color: color! })}>
            양말 추천받기
          </button>
          <button className="link" onClick={() => onDone(null)}>
            신발 없이 추천받기
          </button>
        </div>
      </div>
    </main>
  );
}
