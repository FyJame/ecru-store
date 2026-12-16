"use client";
import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BRAND, formatPrice } from "@/lib/config";
import type { Product } from "@/lib/types";
import { ProductImage } from "./ProductImage";
function Hanger() {
  return (<svg viewBox="0 0 120 44" className="mx-auto block w-24 text-ink/85" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M60 0v6a6.5 6.5 0 1 1-6.5 6.5" /><path d="M60 20 8 42h104Z" /></svg>);
}
function RailItem({ product, index }: { product: Product; index: number }) {
  const reduce = useReducedMotion();
  const img = product.product_images[0]?.url;
  const amp = 0.7 + (index % 3) * 0.35;
  return (
    <motion.li className="w-[235px] shrink-0 snap-start sm:w-[270px] md:w-[300px]" style={{ transformOrigin: "50% 0%" }} animate={reduce ? undefined : { rotate: [0, amp, 0, -amp, 0] }} transition={{ duration: 7 + (index % 4), repeat: Infinity, ease: "easeInOut", delay: index * 0.3 }} whileHover={{ rotate: 0, y: -4, transition: { type: "spring", stiffness: 180, damping: 14 } }}>
      <Link href={`/checkout/${product.slug}`} className="group block" aria-label={`${product.name}, ${formatPrice(product.price)}`}>
        <Hanger />
        <div className="-mt-1 aspect-[3/4] overflow-hidden border border-mist bg-bone">
          <ProductImage src={img} alt={product.name} label={product.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        </div>
        <div className="mt-3.5 space-y-1">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="truncate font-medium text-ink">{product.name}</h3>
            <span className="shrink-0 text-xs text-ash">{formatPrice(product.price)}</span>
          </div>
          {product.category && <p className="text-xs text-ash">{product.category}</p>}
          <p className="pt-1 text-xs font-medium text-ink transition-transform duration-200 group-hover:translate-x-1">Take it to checkout →</p>
        </div>
      </Link>
    </motion.li>
  );
}
export function ClothingRail({ products, subtitle }: { products: Product[]; subtitle?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.7, behavior: "smooth" });
  return (
    <section id="rail" className="border-b border-mist bg-paper pt-10 pb-16 md:pt-14 md:pb-24" aria-labelledby="rail-title">
      <div className="mx-auto mb-10 flex max-w-[1440px] flex-col justify-between gap-6 px-5 md:flex-row md:items-end md:px-10">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-ash">Limited Release · June 2026</p>
          <h1 id="rail-title" className="mt-2 font-display text-4xl leading-[1.02] tracking-tight text-ink md:text-6xl">{BRAND} — The New Era</h1>
          <p className="mt-3 max-w-md text-sm text-ash">{subtitle || "A new chapter of elevated essentials and statement silhouettes. Tap any piece on the rail to take it to checkout."}</p>
        </div>
        <div className="hidden gap-2 md:flex">
          <button type="button" onClick={() => scroll(-1)} aria-label="Slide rail left" className="flex h-10 w-10 items-center justify-center border border-mist text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"><ArrowLeft size={16} strokeWidth={1.5} /></button>
          <button type="button" onClick={() => scroll(1)} aria-label="Slide rail right" className="flex h-10 w-10 items-center justify-center border border-mist text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"><ArrowRight size={16} strokeWidth={1.5} /></button>
        </div>
      </div>
      {products.length === 0 ? (
        <div className="mx-auto max-w-[1440px] px-5 md:px-10"><div className="border border-dashed border-mist bg-bone p-10 text-sm text-ash">The rail is empty. Add and publish products in <span className="font-medium text-ink">/admin</span> and they will hang here automatically.</div></div>
      ) : (
        <div ref={ref} className="no-scrollbar snap-x snap-proximity overflow-x-auto overflow-y-hidden pb-4" tabIndex={0} aria-label="Clothing rail, scroll horizontally">
          <div className="relative w-max min-w-full px-5 md:px-10">
            <div className="absolute left-0 right-0 top-0 h-[3px] bg-ink" aria-hidden />
            <ul className="flex gap-5 pt-[3px] md:gap-8">{products.map((p, i) => (<RailItem key={p.id} product={p} index={i} />))}</ul>
          </div>
        </div>
      )}
    </section>
  );
}
