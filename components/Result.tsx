"use client";

import { useState } from "react";
import { CATALOG_IS_SAMPLE, findProduct, productImage } from "@/lib/catalog";
import type { Product, RecommendResponse } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { Studio3D } from "./Studio3D";

export type TryOnState =
  | { status: "loading" }
  | { status: "done"; image: string }
  | { status: "failed"; message: string };

interface Props {
  photo: string | null;
  result: RecommendResponse;
  tryOns: Record<string, TryOnState | undefined>;
  selectedId: string;
  onSelect: (id: string) => void;
  onRetry: () => void;
  onReset: () => void;
}

export function Result({ photo, result, tryOns, selectedId, onSelect, onRetry, onReset }: Props) {
  const { reading } = result;
  const selected = findProduct(selectedId)!;

  return (
    <main className="result">
      <section className="stage" aria-label="착용 모습">
        {photo && result.tryOn.available ? (
          <PhotoStage
            key={selectedId}
            photo={photo}
            product={selected}
            state={tryOns[selectedId]}
            onRetry={onRetry}
          />
        ) : (
          <>
            <Studio3D
              framing="worn"
              look={selected}
              worn={reading.bottom}
              label={`${selected.name} 착용 모습`}
              fallback={productImage(selected)}
            />
            {photo && !result.tryOn.available && (
              <>
                <img className="stage-inset" src={photo} alt="올린 착장 사진" />
                <p className="stage-caption">
                  {result.tryOn.reason === "feet-hidden"
                    ? "사진에 발이 보이지 않아 3D로 신겨봤습니다. 발까지 나온 사진을 올리면 사진 위에 신겨드립니다."
                    : "사진 합성은 성인으로 확인되는 사진에만 제공합니다. 대신 3D로 신겨봤습니다."}
                </p>
              </>
            )}
          </>
        )}
      </section>

      <div className="info">
        <header className="reading">
          <h1>{reading.headline}</h1>
          <p>{reading.summary}</p>
          <ul className="palette" aria-label="착장 색">
            {reading.palette.map((c) => (
              <li key={c.name + c.hex}>
                <span style={{ background: c.hex }} />
                {c.name}
              </li>
            ))}
          </ul>
        </header>

        <section className="cards" aria-label="추천 양말">
          {reading.picks.map(({ productId, reason }) => (
            <ProductCard
              key={productId}
              product={findProduct(productId)!}
              reason={reason}
              selected={productId === selectedId}
              onSelect={() => onSelect(productId)}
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
  photo,
  product,
  state,
  onRetry,
}: {
  photo: string;
  product: Product;
  state?: TryOnState;
  onRetry: () => void;
}) {
  const [before, setBefore] = useState(false);

  if (state?.status === "done") {
    return (
      <>
        <img
          className="stage-photo"
          src={before ? photo : state.image}
          alt={before ? "올린 착장 사진" : `${product.name} 착용 모습`}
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
          <p>AI 합성 이미지로, 실제 상품과 다를 수 있습니다.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <img className="stage-photo" src={photo} alt="올린 착장 사진" />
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
            <p>{product.name}, 신겨보는 중입니다. 1분 정도 걸릴 수 있습니다.</p>
            <span className="bar" aria-hidden="true" />
          </>
        )}
      </div>
    </>
  );
}
