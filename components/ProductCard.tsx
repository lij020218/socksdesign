import { LENGTH_LABEL, formatWon } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { FlatSock } from "./SockArt";

interface Props {
  product: Product;
  tag: string;
  reason: string;
  selected: boolean;
  onSelect: () => void;
}

export function ProductCard({ product, tag, reason, selected, onSelect }: Props) {
  return (
    <article className="card" data-selected={selected}>
      <div className="card-art">
        <FlatSock look={product} />
      </div>
      <div className="card-body">
        <p className="card-tag">{tag}</p>
        <h3>{product.name}</h3>
        <p className="card-price">{formatWon(product.price)}</p>
        <p className="card-reason">{reason}</p>
        <p className="card-spec">
          {LENGTH_LABEL[product.length]} · {product.material}
        </p>
        <div className="card-actions">
          <button className="btn btn-line" aria-pressed={selected} onClick={onSelect}>
            {selected ? "신어보는 중" : "신어보기"}
          </button>
          {product.buyUrl ? (
            <a className="btn btn-main" href={product.buyUrl} target="_blank" rel="noreferrer">
              구매하기
            </a>
          ) : (
            <span className="soon">판매 준비 중</span>
          )}
        </div>
      </div>
    </article>
  );
}
