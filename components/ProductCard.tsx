import { LENGTH_LABEL, formatWon, productImage } from "@/lib/catalog";
import type { Product } from "@/lib/types";

interface Props {
  product: Product;
  reason: string;
  selected: boolean;
  onSelect: () => void;
}

export function ProductCard({ product, reason, selected, onSelect }: Props) {
  return (
    <article className="card" data-selected={selected}>
      <button className="card-shot" aria-pressed={selected} onClick={onSelect}>
        <img src={productImage(product)} width={1200} height={1500} alt={product.name} />
        <span className="card-state">{selected ? "착용 중" : "신어보기"}</span>
      </button>
      <h3>{product.name}</h3>
      <p className="card-price">{formatWon(product.price)}</p>
      <p className="card-reason">{reason}</p>
      <p className="card-spec">
        {LENGTH_LABEL[product.length]}, {product.material}
      </p>
      {product.buyUrl ? (
        <a className="btn" href={product.buyUrl} target="_blank" rel="noreferrer">
          구매하기
        </a>
      ) : (
        <p className="card-spec">판매 준비 중</p>
      )}
    </article>
  );
}
