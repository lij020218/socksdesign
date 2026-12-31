"use client";

import { useEffect, useRef, useState } from "react";
import { findProduct, productImage } from "@/lib/catalog";
import { LOOKS } from "@/lib/samples";
import type { OutfitReading } from "@/lib/types";
import { Studio3D } from "./Studio3D";

const RUNWAY = ["rib-red", "sport-white", "argyle-mono", "stripe-grey", "marl-charcoal", "rib-ecru"].map(
  (id) => findProduct(id)!,
);

interface Props {
  error: string | null;
  onFile: (file: File) => void;
  onLook: (reading: OutfitReading) => void;
}

export function Home({ error, onFile, onLook }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [turn, setTurn] = useState(0);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      if (!document.hidden && window.scrollY < innerHeight) setTurn((n) => (n + 1) % RUNWAY.length);
    }, 4200);
    return () => clearInterval(t);
  }, []);

  return (
    <main
      className="home"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) onFile(file);
      }}
    >
      <section className="hero" data-dragging={dragging}>
        <h1 className="wordmark" aria-label="러블리삭스하우스">
          <span>LOVELY</span>
          <span>SOCKS</span>
          <span>HOUSE</span>
        </h1>
        <Studio3D
          framing="hero"
          look={RUNWAY[turn]}
          spin
          label={RUNWAY[turn].name}
          fallback={productImage(RUNWAY[turn])}
        />
        <div className="hero-foot">
          <p className="hero-lead">
            오늘의 착장을 올리면,
            <br />
            어울리는 양말을 골라 신겨드립니다.
          </p>
          <div className="hero-action">
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <input
              ref={input}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) onFile(file);
              }}
            />
            <button className="btn" onClick={() => input.current?.click()}>
              {dragging ? "여기에 놓기" : "착장 사진 올리기"}
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="looks-title">
        <h2 id="looks-title" className="section-title">
          사진 없이 보기
        </h2>
        <ul className="looks">
          {LOOKS.map(({ id, label, reading }) => (
            <li key={id}>
              <button onClick={() => onLook(reading)}>
                <img src={`/looks/${id}.webp`} width={1200} height={1600} alt="" loading="lazy" />
                <span>{label}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <footer className="foot">
        <p>발까지 나온 전신 사진이 가장 정확합니다.</p>
        <p>사진은 추천과 착용 이미지 제작을 위해 AI 서비스(OpenAI)로 전송되며, 이 사이트에 저장되지 않습니다.</p>
      </footer>
    </main>
  );
}
