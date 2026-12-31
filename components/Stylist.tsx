"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { postJson, preparePhoto } from "@/lib/photo";
import type { Look } from "@/lib/samples";
import type { TrendPair } from "@/lib/trends";
import type { LegRegion, OutfitReading, RecommendResponse } from "@/lib/types";
import { Home } from "./Home";
import { Result, type TryOnState } from "./Result";

type View =
  | { name: "home"; error: string | null }
  | { name: "reading"; photo: string }
  | { name: "result"; photo: string | null; result: RecommendResponse };

const message = (err: unknown) =>
  err instanceof TypeError || !(err instanceof Error)
    ? "연결이 끊겼습니다. 인터넷을 확인하고 다시 시도해 주세요."
    : err.message;

interface Props {
  looks: Look[];
  pairs: TrendPair[];
  updatedAt: string;
}

export function Stylist(trendProps: Props) {
  const [view, setView] = useState<View>({ name: "home", error: null });
  const [selectedId, setSelectedId] = useState("");
  const [tryOns, setTryOns] = useState<Record<string, TryOnState | undefined>>({});
  /** 지금 착장의 요청 묶음. 새 착장을 시작하면 이전 요청을 모두 취소합니다. */
  const session = useRef(new AbortController());

  const restart = useCallback(() => {
    session.current.abort();
    session.current = new AbortController();
    setTryOns({});
    return session.current.signal;
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view.name]);

  const wear = async (photo: string, region: LegRegion, productId: string) => {
    const { signal } = session.current;
    const set = (s: TryOnState) => {
      if (!signal.aborted) setTryOns((all) => ({ ...all, [productId]: s }));
    };
    set({ status: "loading" });
    try {
      const { image } = await postJson<{ image: string }>(
        "/api/try-on",
        { photo, region, productId },
        signal,
      );
      set({ status: "done", image });
    } catch (err) {
      set({ status: "failed", message: message(err) });
    }
  };

  const onFile = async (file: File) => {
    const signal = restart();
    let photo: string;
    try {
      photo = await preparePhoto(file);
    } catch {
      setView({ name: "home", error: "이 파일은 열 수 없습니다. JPG나 PNG 사진을 올려 주세요." });
      return;
    }
    if (signal.aborted) return;
    setView({ name: "reading", photo });
    try {
      const result = await postJson<RecommendResponse>("/api/recommend", { photo }, signal);
      const first = result.reading.picks[0].productId;
      setSelectedId(first);
      setView({ name: "result", photo, result });
      if (result.tryOn.available) wear(photo, result.tryOn.region, first);
    } catch (err) {
      if (!signal.aborted) setView({ name: "home", error: message(err) });
    }
  };

  const onLook = (reading: OutfitReading) => {
    restart();
    setSelectedId(reading.picks[0].productId);
    setView({
      name: "result",
      photo: null,
      result: { reading, tryOn: { available: false, reason: "feet-hidden" } },
    });
  };

  const goHome = () => {
    restart();
    setView({ name: "home", error: null });
  };

  const tryOnSelected = (id: string) => {
    if (view.name === "result" && view.photo && view.result.tryOn.available) {
      wear(view.photo, view.result.tryOn.region, id);
    }
  };

  return (
    <>
      {view.name !== "home" && (
        <header className="top">
          <button className="logo" onClick={goHome} aria-label="러블리삭스하우스 처음으로">
            LOVELYSOCKSHOUSE
          </button>
        </header>
      )}

      {view.name === "home" && <Home {...trendProps} error={view.error} onFile={onFile} onLook={onLook} />}

      {view.name === "reading" && (
        <main className="waiting">
          <img src={view.photo} alt="올린 착장 사진" />
          <div className="stage-bar" role="status">
            <span className="bar" aria-hidden="true" />
            <h1>착장을 보고 있습니다</h1>
            <button className="link" onClick={goHome}>
              취소
            </button>
          </div>
        </main>
      )}

      {view.name === "result" && (
        <Result
          photo={view.photo}
          result={view.result}
          tryOns={tryOns}
          selectedId={selectedId}
          onSelect={(id) => {
            setSelectedId(id);
            const status = tryOns[id]?.status;
            if (status !== "done" && status !== "loading") tryOnSelected(id);
            if (matchMedia("(max-width: 860px)").matches) window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onRetry={() => tryOnSelected(selectedId)}
          onReset={goHome}
        />
      )}
    </>
  );
}
