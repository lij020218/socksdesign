"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { frameOnPerson, postJson, preparePhoto, regionIn } from "@/lib/photo";
import type { Look } from "@/lib/samples";
import { type ShoeChoice, withShoes } from "@/lib/shoes";
import type { TrendPair } from "@/lib/trends";
import type { Outfit, OutfitReading, Pick, ReadResponse } from "@/lib/types";
import { Home } from "./Home";
import { Result, type TryOnState } from "./Result";
import { ShoePicker } from "./ShoePicker";

/** 사람 둘레로 자른 사진과, 그 사진 기준으로 옮긴 읽기 결과 */
export interface Shot extends ReadResponse {
  photo: string;
  /** 사람의 가로 중심 */
  center: number;
}

type View =
  | { name: "home"; error: string | null }
  | { name: "waiting"; photo: string; label: string }
  | { name: "shoes"; shot: Shot; seen: boolean }
  | { name: "result"; shot: Shot | null; reading: OutfitReading };

const message = (err: unknown) =>
  err instanceof TypeError || !(err instanceof Error)
    ? "연결이 끊겼습니다. 인터넷을 확인하고 다시 시도해 주세요."
    : err.message;

async function frame(file: File, read: ReadResponse): Promise<Shot> {
  const box = read.person ? await frameOnPerson(file, read.person) : { left: 0, top: 0, right: 1, bottom: 1 };
  const middle = read.person ? (read.person.left + read.person.right) / 2 : 0.5;
  return {
    ...read,
    photo: await preparePhoto(file, box),
    center: (middle - box.left) / (box.right - box.left),
    tryOn: read.tryOn.available ? { ...read.tryOn, region: regionIn(box, read.tryOn.region) } : read.tryOn,
  };
}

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

  const wear = async ({ photo, tryOn }: Shot, productId: string) => {
    if (!tryOn.available) return;
    const status = tryOns[productId]?.status;
    if (status === "done" || status === "loading") return;
    const { signal } = session.current;
    const set = (s: TryOnState) => {
      if (!signal.aborted) setTryOns((all) => ({ ...all, [productId]: s }));
    };
    set({ status: "loading" });
    try {
      const { region, shod } = tryOn;
      const { image } = await postJson<{ image: string }>("/api/try-on", { photo, region, shod, productId }, signal);
      set({ status: "done", image });
    } catch (err) {
      set({ status: "failed", message: message(err) });
    }
  };

  const recommend = async (shot: Shot, outfit: Outfit) => {
    const { signal } = session.current;
    setView({ name: "waiting", photo: shot.photo, label: "양말을 고르고 있습니다" });
    try {
      const { picks } = await postJson<{ picks: Pick[] }>("/api/recommend", { photo: shot.photo, outfit }, signal);
      if (signal.aborted) return;
      const first = picks[0].productId;
      setSelectedId(first);
      setView({
        name: "result",
        shot,
        reading: { headline: shot.headline, summary: shot.summary, outfit, picks },
      });
      if (shot.tryOn.available && !shot.tryOn.askAdult) wear(shot, first);
    } catch (err) {
      if (!signal.aborted) setView({ name: "home", error: message(err) });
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
    setView({ name: "waiting", photo, label: "착장을 보고 있습니다" });
    try {
      const shot = await frame(file, await postJson<ReadResponse>("/api/read", { photo }, signal));
      if (signal.aborted) return;
      if (shot.outfit.garments.some((g) => g.part === "shoes")) await recommend(shot, shot.outfit);
      else setView({ name: "shoes", shot, seen: false });
    } catch (err) {
      if (!signal.aborted) setView({ name: "home", error: message(err) });
    }
  };

  const onLook = (reading: OutfitReading) => {
    restart();
    setSelectedId(reading.picks[0].productId);
    setView({ name: "result", shot: null, reading });
  };

  const goHome = () => {
    restart();
    setView({ name: "home", error: null });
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

      {view.name === "waiting" && (
        <main className="waiting">
          <img src={view.photo} alt="올린 착장 사진" />
          <div className="stage-bar" role="status">
            <span className="bar" aria-hidden="true" />
            <h1>{view.label}</h1>
            <button className="link" onClick={goHome}>
              취소
            </button>
          </div>
        </main>
      )}

      {view.name === "shoes" && (
        <ShoePicker
          photo={view.shot.photo}
          seen={view.seen}
          onDone={(choice: ShoeChoice) => recommend(view.shot, withShoes(view.shot.outfit, choice))}
        />
      )}

      {view.name === "result" && (
        <Result
          shot={view.shot}
          reading={view.reading}
          tryOns={tryOns}
          selectedId={selectedId}
          onSelect={(id) => {
            setSelectedId(id);
            if (view.shot?.tryOn.available && !view.shot.tryOn.askAdult) wear(view.shot, id);
            if (matchMedia("(max-width: 860px)").matches) window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onRetry={() => view.shot && wear(view.shot, selectedId)}
          onAdult={(adult) => {
            if (!view.shot?.tryOn.available) return;
            const shot: Shot = {
              ...view.shot,
              tryOn: adult
                ? { ...view.shot.tryOn, askAdult: false }
                : { available: false, reason: "adults-only" },
            };
            setView({ ...view, shot });
            if (adult) wear(shot, selectedId);
          }}
          onShoes={() =>
            view.shot &&
            setView({
              name: "shoes",
              shot: view.shot,
              seen: view.reading.outfit.garments.some((g) => g.part === "shoes"),
            })
          }
          onReset={goHome}
        />
      )}
    </>
  );
}
