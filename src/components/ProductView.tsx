"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/config";
import type { Product } from "@/lib/types";
import { ProductImage } from "./ProductImage";

export function ProductView({ product }: { product: Product }) {
  const { add } = useCart();
  const images = product.product_images;
  const [active, setActive] = useState(0);
  const [color, setColor] = useState(product.colors[0]?.name ?? "");
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  const selected = product.product_sizes.find((s) => s.size === size);
  const total = useMemo(() => product.product_sizes.reduce((n, s) => n + s.stock, 0), [product]);
  const max = selected?.stock ?? 0;

  function handleAdd() {
    if (!size || !selected) return setError("Choose a size first.");
    if (selected.stock < 1) return setError("That size is sold out.");
    setError("");
    add(
      { productId: product.id, slug: product.slug, name: product.name, price: product.price, image: images[0]?.url ?? null, size, color, maxStock: selected.stock },
      qty
    );
  }

  return (
    <div className="mx-auto grid max-w-[1600px] gap-8 px-0 md:grid-cols-[1.4fr_1fr] md:gap-16 md:px-10 md:py-12">
      {/* Gallery */}
      <div className="flex flex-col gap-3 md:flex-row-reverse md:gap-4">
        <div className="relative aspect-[3/4] flex-1 overflow-hidden bg-bone">
          <AnimatePresence mode="wait">
            <motion.div key={active} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <ProductImage src={images[active]?.url} alt={`${product.name}, view ${active + 1}`} label={product.name} className="h-full w-full" eager />
            </motion.div>
          </AnimatePresence>
        </div>
        {images.length > 1 && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 md:w-20 md:flex-col md:overflow-y-auto md:px-0">
            {images.map((img, i) => (
              <button key={img.id} onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`} aria-current={i === active} className={`aspect-[3/4] w-16 shrink-0 overflow-hidden border md:w-full ${i === active ? "border-ink" : "border-transparent opacity-60 hover:opacity-100"}`}>
                <ProductImage src={img.url} alt="" className="h-full w-full" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="px-5 pb-16 md:sticky md:top-24 md:self-start md:px-0">
        <p className="text-sm text-ash">{product.category}</p>
        <h1 className="mt-2 font-display text-4xl leading-tight md:text-5xl">{product.name}</h1>
        <p className="mt-4 text-lg">{formatPrice(product.price)}</p>
        <p className="mt-6 max-w-md whitespace-pre-line text-sm leading-relaxed text-ash">{product.description}</p>

        {product.colors.length > 0 && (
          <div className="mt-8">
            <p className="mb-3 text-sm">Color: <span className="text-ash">{color}</span></p>
            <div className="flex flex-wrap gap-3">
              {product.colors.map((c) => (
                <button key={c.name} onClick={() => setColor(c.name)} title={c.name} aria-label={c.name} aria-pressed={color === c.name} className={`h-9 w-9 rounded-full border p-0.5 ${color === c.name ? "border-ink" : "border-mist"}`}>
                  <span className="block h-full w-full rounded-full border border-ink/10" style={{ background: c.hex }} />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8">
          <p className="mb-3 text-sm">Size</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Size">
            {product.product_sizes.map((s) => (
              <button
                key={s.size}
                disabled={s.stock < 1}
                onClick={() => { setSize(s.size); setQty(1); setError(""); }}
                aria-pressed={size === s.size}
                className={`h-12 min-w-14 border px-4 text-sm transition-colors ${size === s.size ? "border-ink bg-ink text-paper" : "border-mist hover:border-ink"} disabled:cursor-not-allowed disabled:text-ash disabled:line-through disabled:hover:border-mist`}
              >
                {s.size}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-ash" aria-live="polite">
            {total === 0 ? "Sold out" : selected ? (selected.stock <= 3 ? `Only ${selected.stock} left in ${selected.size}` : `In stock in ${selected.size}`) : "In stock"}
          </p>
        </div>

        <div className="mt-8 flex items-center gap-4">
          <div className="flex items-center border border-mist">
            <button className="flex h-12 w-12 items-center justify-center" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><Minus size={14} /></button>
            <span className="w-8 text-center text-sm">{qty}</span>
            <button className="flex h-12 w-12 items-center justify-center disabled:opacity-30" disabled={!size || qty >= max} onClick={() => setQty((q) => Math.min(max, q + 1))} aria-label="Increase quantity"><Plus size={14} /></button>
          </div>
          <button onClick={handleAdd} disabled={total === 0} className="btn flex-1">{total === 0 ? "Sold out" : "Add to cart"}</button>
        </div>
        {error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}
      </div>
    </div>
  );
}
