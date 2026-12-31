"use client";

import { useEffect, useRef, useState } from "react";
import type { Framing, Studio, Worn } from "@/lib/sock3d";
import type { SockLook } from "@/lib/types";

interface Props {
  framing: Framing;
  look: SockLook;
  worn?: Worn;
  /** 저절로 천천히 돌게 할지 */
  spin?: boolean;
  label: string;
  /** 3D를 쓸 수 없을 때 보일 이미지 */
  fallback: string;
}

/** 드래그로 돌려볼 수 있는 3D 양말 */
export function Studio3D({ framing, look, worn, spin = false, label, fallback }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const studio = useRef<Studio | null>(null);
  const wake = useRef(() => {});
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const el = canvas.current!;
    let gone = false;
    let frame = 0;
    let angle = 0;
    let speed = 0;
    let grab: number | null = null;
    let last = 0;
    let visible = true;
    const cleanup: (() => void)[] = [];
    const spinning = spin && !matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tick = (now: number) => {
      frame = 0;
      const s = studio.current;
      if (!s || !visible) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (grab === null) {
        angle += speed;
        speed *= 0.93;
        if (spinning) angle += dt * 0.35;
      }
      s.turn(angle);
      s.render();
      if (spinning || grab !== null || Math.abs(speed) > 0.0004) wake.current();
    };
    wake.current = () => {
      if (!frame && !gone) frame = requestAnimationFrame(tick);
    };

    const start = async () => {
      const { createStudio } = await import("@/lib/sock3d");
      if (gone) return;
      const s = createStudio(el, framing);
      studio.current = s;
      const fit = new ResizeObserver(() => {
        const { width, height } = el.getBoundingClientRect();
        if (width && height) s.resize(width, height, Math.min(2, Math.max(1.6, devicePixelRatio)));
        wake.current();
      });
      fit.observe(el);
      const seen = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) wake.current();
      });
      seen.observe(el);
      cleanup.push(() => fit.disconnect(), () => seen.disconnect());
      setState("ready");
    };
    start().catch((err) => {
      console.warn("3D를 표시할 수 없습니다.", err);
      if (!gone) setState("failed");
    });

    const down = (e: PointerEvent) => {
      grab = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (grab === null) return;
      speed = (e.clientX - grab) * 0.008;
      angle += speed;
      grab = e.clientX;
      wake.current();
    };
    const up = () => {
      grab = null;
      wake.current();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      cleanup.forEach((f) => f());
      studio.current?.dispose();
      studio.current = null;
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [framing, spin]);

  const { type, hex } = worn ?? {};
  useEffect(() => {
    if (state !== "ready") return;
    studio.current?.show(look, type && hex ? { type, hex } : undefined);
    wake.current();
  }, [state, look, type, hex]);

  return (
    <div className="studio" data-state={state} role="img" aria-label={label}>
      <canvas ref={canvas} hidden={state === "failed"} />
      {state === "failed" && <img src={fallback} alt="" />}
    </div>
  );
}
