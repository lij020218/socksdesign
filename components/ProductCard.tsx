import { LENGTH_LABEL, findProduct, formatWon, fullName, productImage } from "@/lib/catalog";
import { lch } from "@/lib/color";
import type { Pick, Product } from "@/lib/types";

interface Props {
  pick: Pick;
  /** 지금 보고 있는 색 */
  product: Product;
  selected: boolean;
  onSelect: (productId: string) => void;
}

const swatch = (p: Product) =>
  p.accent === p.base || p.pattern === "marl"
    ? p.base
    : `linear-gradient(135deg, ${p.base} 50%, ${p.accent} 50%)`;

export function ProductCard({ pick, product, selected, onSelect }: Props) {
  const { pairing } = pick.colors.find((c) => c.productId === product.id) ?? pick;
  return (
    <article className="card" data-selected={selected}>
      <button className="card-shot" aria-pressed={selected} onClick={() => onSelect(product.id)}>
        <img src={productImage(product)} width={1200} height={1500} alt={fullName(product)} />
        <span className="card-state">{selected ? "착용 중" : "신어보기"}</span>
      </button>
      <h3>{product.name}</h3>
      <p className="card-price">{formatWon(product.price)}</p>
      <p className="card-color">{product.colorName}</p>
      {pick.colors.length > 1 && (
        <ul className="swatches" aria-label="이 착장에 어울리는 색">
          {pick.colors.map(({ productId }) => {
            const p = findProduct(productId)!;
            return (
              <li key={productId}>
                <button
                  aria-label={p.colorName}
                  title={p.colorName}
                  aria-pressed={productId === product.id}
                  onClick={() => onSelect(productId)}
                >
                  <span style={{ background: swatch(p) }} data-light={lch(p.base).l > 0.85} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <p className="card-reason">{product.id === pick.productId ? pick.reason : pairing.note}</p>
      {pairing.trend && (
        <p className="card-trend">
          {pairing.trend.text}{" "}
          <a href={pairing.trend.source.url} target="_blank" rel="noreferrer">
            {pairing.trend.source.name}
          </a>
        </p>
      )}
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
