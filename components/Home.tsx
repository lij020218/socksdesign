"use client";

import { useEffect, useRef, useState } from "react";
import { findProduct } from "@/lib/catalog";
import { SAMPLES } from "@/lib/samples";
import type { OutfitReading } from "@/lib/types";
import { WornLegs } from "./SockArt";

const PARADE = ["pink-heart", "sky-stripe", "forest-argyle", "white-sport", "mustard-stripe", "lilac-check"].map(
  (id) => findProduct(id)!,
);

interface Props {
  error: string | null;
  onFile: (file: File) => void;
  onSample: (reading: OutfitReading) => void;
}

export function Home({ error, onFile, onSample }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [turn, setTurn] = useState(0);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setTurn((n) => (n + 1) % PARADE.length), 1700);
    return () => clearInterval(t);
  }, []);

  return (
    <main
      className="home"
      data-dragging={dragging}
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
      <section className="home-copy">
        <h1>
          오늘 뭐
          <br />
          입었어요?
        </h1>
        <p className="lead">
          착장 사진을 보내주면 어울리는 양말 세 켤레를 골라 신은 모습까지 보여드려요.
        </p>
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
        <button className="btn btn-main" onClick={() => input.current?.click()}>
          착장 사진 올리기
        </button>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <p className="fine">
          신발까지 나온 전신 사진이 가장 좋아요. 사진은 추천을 위해 AI 서비스(OpenAI)로 전송되고, 이 사이트에는
          저장되지 않아요.
        </p>
      </section>

      <div className="home-legs">
        <WornLegs
          look={PARADE[turn]}
          bottom={{ type: "cropped", hex: "#2F5C8F" }}
          shoes={{ type: "sneakers", hex: "#FBFAF6" }}
          label="양말을 갈아 신는 두 다리 그림"
        />
      </div>

      <section className="samples" aria-labelledby="samples-title">
        <h2 id="samples-title">사진 없이 먼저 보기</h2>
        <ul>
          {SAMPLES.map(({ label, reading }) => (
            <li key={label}>
              <button onClick={() => onSample(reading)}>
                <span className="sample-art">
                  <WornLegs
                    look={findProduct(reading.picks[0].productId)!}
                    bottom={reading.bottom}
                    shoes={reading.shoes}
                  />
                </span>
                {label}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
