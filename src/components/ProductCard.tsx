import Link from "next/link";
import { formatPrice } from "@/lib/config";
import { totalStock } from "@/lib/data";
import type { Product } from "@/lib/types";
import { ProductImage } from "./ProductImage";

export function ProductCard({ product }: { product: Product }) {
  const [a, b] = product.product_images;
  const soldOut = totalStock(product) === 0;
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-bone">
        <ProductImage src={a?.url} alt={product.name} label={product.name} className="absolute inset-0 h-full w-full" />
        {b && (
          <ProductImage src={b.url} alt="" className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        )}
        {soldOut && <span className="absolute left-3 top-3 bg-paper px-2.5 py-1 text-xs">Sold out</span>}
      </div>
      <div className="mt-3 flex items-start justify-between gap-4 text-sm">
        <div>
          <p>{product.name}</p>
          {product.colors.length > 0 && (
            <div className="mt-1.5 flex gap-1.5" aria-label={`${product.colors.length} colors`}>
              {product.colors.slice(0, 5).map((c) => (
                <span key={c.name} title={c.name} className="h-3 w-3 rounded-full border border-ink/20" style={{ background: c.hex }} />
              ))}
            </div>
          )}
        </div>
        <p className="shrink-0">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}
