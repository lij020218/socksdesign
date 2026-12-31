"use client";

import { useState } from "react";
import { CATALOG_IS_SAMPLE, findProduct } from "@/lib/catalog";
import type { Product, RecommendResponse } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { WornLegs } from "./SockArt";

export type TryOnState =
  | { status: "loading" }
  | { status: "done"; image: string }
  | { status: "failed"; message: string };

const TAGS = ["가장 잘 맞아요", "편하게 신기 좋아요", "조금 과감하게"];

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
  const { reading, tryOn } = result;
  const picks = reading.picks.map((p) => ({ ...p, product: findProduct(p.productId)! }));
  const selected = findProduct(selectedId)!;

  return (
    <main className="result">
      <section className="stage-col" aria-label="입어본 모습">
        <Stage
          key={selectedId}
          photo={photo}
          product={selected}
          result={result}
          state={tryOns[selectedId]}
          onRetry={onRetry}
        />
        {photo && !tryOn.available && (
          <p className="note">
            {tryOn.reason === "feet-hidden"
              ? "사진에 발목과 신발이 안 보여서 그림으로 신겨봤어요. 신발까지 나온 사진이면 사진 위에 바로 신겨드려요."
              : "사진 합성은 성인으로 확인되는 사진에만 해드려요. 대신 그림으로 신겨봤어요."}
          </p>
        )}
      </section>

      <div className="info-col">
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

        <section aria-labelledby="picks-title">
          <h2 id="picks-title">이 착장엔 이 양말</h2>
          <div className="cards">
            {picks.map(({ product, reason }, i) => (
              <ProductCard
                key={product.id}
                product={product}
                tag={TAGS[i]}
                reason={reason}
                selected={product.id === selectedId}
                onSelect={() => onSelect(product.id)}
              />
            ))}
          </div>
          {CATALOG_IS_SAMPLE && <p className="fine">상품과 가격은 예시예요.</p>}
        </section>

        <button className="btn btn-line again" onClick={onReset}>
          다른 착장으로 하기
        </button>
      </div>
    </main>
  );
}

function Stage({
  photo,
  product,
  result,
  state,
  onRetry,
}: {
  photo: string | null;
  product: Product;
  result: RecommendResponse;
  state?: TryOnState;
  onRetry: () => void;
}) {
  const [before, setBefore] = useState(false);
  const { reading, tryOn } = result;
  const drawing = (
    <WornLegs
      look={product}
      bottom={reading.bottom}
      shoes={reading.shoes}
      label={`${product.name}을 신은 모습 그림`}
    />
  );

  if (!photo || !tryOn.available) {
    return (
      <figure className="stage stage-drawn">
        {drawing}
        {photo && <img className="stage-inset" src={photo} alt="올린 착장 사진" />}
      </figure>
    );
  }

  if (state?.status === "done") {
    return (
      <figure className="stage">
        <img
          className="stage-photo"
          src={before ? photo : state.image}
          alt={before ? "올린 착장 사진" : `${product.name}을 신은 모습`}
        />
        <div className="toggle" role="group" aria-label="비교해서 보기">
          <button aria-pressed={before} onClick={() => setBefore(true)}>
            신기 전
          </button>
          <button aria-pressed={!before} onClick={() => setBefore(false)}>
            신은 후
          </button>
        </div>
        <figcaption>AI로 합성한 이미지라 실제 상품과 조금 다를 수 있어요.</figcaption>
      </figure>
    );
  }

  const failed = state?.status === "failed";
  return (
    <figure className="stage">
      <img className="stage-photo" src={photo} alt="올린 착장 사진" />
      <div className="stage-preview">{drawing}</div>
      <div className="stage-status" role="status">
        {failed ? (
          <>
            <span>{state.message}</span>
            <button onClick={onRetry}>다시 신겨보기</button>
          </>
        ) : (
          <>
            <span className="knit" aria-hidden="true" />
            <span>사진에 신겨보는 중이에요. 1분 정도 걸릴 수 있어요.</span>
          </>
        )}
      </div>
    </figure>
  );
}
