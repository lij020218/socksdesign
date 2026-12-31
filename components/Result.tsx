"use client";

import { useEffect, useState } from "react";
import { CATALOG_IS_SAMPLE, findProduct, fullName, productImage } from "@/lib/catalog";
import { closeUp } from "@/lib/photo";
import type { OutfitReading, Product } from "@/lib/types";
import { ColorStack } from "./ColorStack";
import { ProductCard } from "./ProductCard";
import { Studio3D } from "./Studio3D";
import type { Shot } from "./Stylist";

export type TryOnState =
  | { status: "loading" }
  | { status: "done"; image: string }
  | { status: "failed"; message: string };

interface Props {
  /** 올린 사진. 예시 룩이면 null */
  shot: Shot | null;
  reading: OutfitReading;
  tryOns: Record<string, TryOnState | undefined>;
  selectedId: string;
  onSelect: (id: string) => void;
  onRetry: () => void;
  onAdult: (adult: boolean) => void;
  onShoes: () => void;
  onReset: () => void;
}

export function Result(props: Props) {
  const { shot, reading, tryOns, selectedId, onSelect, onRetry, onAdult, onShoes, onReset } = props;
  const selected = findProduct(selectedId)!;
  /** 카드마다 지금 보고 있는 색 */
  const [shown, setShown] = useState(() => reading.picks.map((p) => p.productId));
  const pairing = reading.picks.flatMap((p) => p.colors).find((c) => c.productId === selectedId)!.pairing;

  return (
    <main className="result">
      <section className="stage" aria-label="착용 모습">
        {shot?.tryOn.available ? (
          shot.tryOn.askAdult ? (
            <>
              <img className="stage-photo" src={shot.photo} alt="올린 착장 사진" />
              <div className="stage-bar">
                <p>사진 속 인물이 성인인가요? 얼굴이 잘 보이지 않아 확인이 필요합니다.</p>
                <div className="answers">
                  <button className="btn" onClick={() => onAdult(true)}>
                    네, 신겨보기
                  </button>
                  <button className="link" onClick={() => onAdult(false)}>
                    아니요
                  </button>
                </div>
              </div>
            </>
          ) : (
            <PhotoStage key={selectedId} shot={shot} product={selected} state={tryOns[selectedId]} onRetry={onRetry} />
          )
        ) : (
          <>
            <div className="stage-3d">
              <Studio3D
                framing="worn"
                look={selected}
                worn={reading.outfit.bottom}
                label={`${fullName(selected)} 착용 모습`}
                fallback={productImage(selected)}
              />
              {shot && <img className="stage-inset" src={shot.photo} alt="올린 착장 사진" />}
            </div>
            {shot && !shot.tryOn.available && (
              <div className="stage-bar">
                <p className="stage-caption">
                  {shot.tryOn.reason === "feet-hidden"
                    ? "사진에 발이 보이지 않아 3D로 신겨봤습니다. 발까지 나온 사진을 올리면 사진 위에 신겨드립니다."
                    : "사진 합성은 성인 사진에만 제공합니다. 대신 3D로 신겨봤습니다."}
                </p>
              </div>
            )}
          </>
        )}
      </section>

      <div className="info">
        <header className="reading">
          <h1>{reading.headline}</h1>
          <p>{reading.summary}</p>
        </header>

        <div>
          <ColorStack garments={reading.outfit.garments} sock={selected} pairing={pairing} />
          {shot && (
            <button className="link shoes-link" onClick={onShoes}>
              {reading.outfit.garments.some((g) => g.part === "shoes") ? "다른 신발로 다시 추천받기" : "신발까지 맞춰 추천받기"}
            </button>
          )}
        </div>

        <section className="cards" aria-label="추천 양말">
          {reading.picks.map((pick, i) => (
            <ProductCard
              key={pick.productId}
              pick={pick}
              product={findProduct(shown[i])!}
              selected={shown[i] === selectedId}
              onSelect={(id) => {
                setShown((all) => all.map((v, k) => (k === i ? id : v)));
                onSelect(id);
              }}
            />
          ))}
        </section>

        <div className="info-foot">
          <button className="btn btn-line" onClick={onReset}>
            다른 착장 올리기
          </button>
          {CATALOG_IS_SAMPLE && <p>상품과 가격은 예시입니다.</p>}
        </div>
      </div>
    </main>
  );
}

function PhotoStage({
  shot,
  product,
  state,
  onRetry,
}: {
  shot: Shot;
  product: Product;
  state?: TryOnState;
  onRetry: () => void;
}) {
  const [before, setBefore] = useState(false);
  const [near, setNear] = useState(false);
  const [closeUps, setCloseUps] = useState<{ worn: string; original: string } | null>(null);
  const image = state?.status === "done" ? state.image : null;
  const region = shot.tryOn.available ? shot.tryOn.region : null;

  useEffect(() => {
    if (!image || !region) return;
    let gone = false;
    Promise.all([closeUp(image, region, shot.center), closeUp(shot.photo, region, shot.center)])
      .then(([worn, original]) => !gone && setCloseUps({ worn, original }))
      .catch((err) => console.warn("가까이 보기를 만들지 못했습니다.", err));
    return () => {
      gone = true;
    };
  }, [image, region, shot]);

  if (image) {
    const src = near && closeUps ? (before ? closeUps.original : closeUps.worn) : before ? shot.photo : image;
    return (
      <>
        <img
          className="stage-photo"
          src={src}
          alt={before ? "올린 착장 사진" : `${fullName(product)} 착용 모습`}
        />
        <div className="stage-bar">
          <div className="toggle" role="group" aria-label="비교해서 보기">
            <button aria-pressed={!before} onClick={() => setBefore(false)}>
              착용
            </button>
            <button aria-pressed={before} onClick={() => setBefore(true)}>
              원본
            </button>
          </div>
          {closeUps && (
            <button className="link" onClick={() => setNear(!near)}>
              {near ? "전신 보기" : "발 가까이 보기"}
            </button>
          )}
          <p>AI 합성 이미지로, 실제 상품과 다를 수 있습니다.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <img className="stage-photo" src={shot.photo} alt="올린 착장 사진" />
      <div className="stage-bar" role="status">
        {state?.status === "failed" ? (
          <>
            <p>{state.message}</p>
            <button className="link" onClick={onRetry}>
              다시 시도
            </button>
          </>
        ) : (
          <>
            <p>{fullName(product)}, 신겨보는 중입니다. 1분 정도 걸릴 수 있습니다.</p>
            <span className="bar" aria-hidden="true" />
          </>
        )}
      </div>
    </>
  );
}
