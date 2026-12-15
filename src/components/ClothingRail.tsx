"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/config";
import type { Product } from "@/lib/types";
import { ProductImage } from "./ProductImage";

function Hanger() {
  return (
    <svg viewBox="0 0 120 48" className="mx-auto block w-24 text-ink" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M60 0v7a7 7 0 1 1-7 7" />
      <path d="M60 22 6 46h108Z" />
    </svg>
  );
}

function RailItem({ product, index }: { product: Product; index: number }) {
  const reduce = useReducedMotion();
  const img = product.product_images[0]?.url;
  const amp = 0.8 + (index % 3) * 0.4;
  return (
    <motion.li
      className="w-[210px] shrink-0 snap-start sm:w-[250px] md:w-[290px]"
      style={{ transformOrigin: "50% 0%" }}
      animate={reduce ? undefined : { rotate: [0, amp, 0, -amp, 0] }}
      transition={{ duration: 7 + (index % 4), repeat: Infinity, ease: "easeInOut", delay: index * 0.35 }}
      whileHover={{ rotate: 0, scale: 1.025, transition: { type: "spring", stiffness: 140, damping: 12 } }}
    >
      <Link href={`/product/${product.slug}`} className="group block" aria-label={`${product.name}, ${formatPrice(product.price)}`}>
        <Hanger />
        <div className="-mt-1.5 aspect-[3/4] overflow-hidden bg-bone">
          <ProductImage src={img} alt={product.name} label={product.name} className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-3 text-sm">
          <span className="truncate">{product.name}</span>
          <span className="shrink-0">{formatPrice(product.price)}</span>
        </div>
      </Link>
    </motion.li>
  );
}

export function ClothingRail({ products }: { products: Product[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.7, behavior: "smooth" });

  return (
    <section className="bg-bone py-16 md:py-24" aria-labelledby="rail-title">
      <div className="mx-auto mb-10 flex max-w-[1600px] items-end justify-between px-5 md:px-10">
        <div>
          <h2 id="rail-title" className="font-display text-4xl md:text-6xl">The rail</h2>
          <p className="mt-3 max-w-sm text-sm text-ash">Everything that just arrived, hung in the order it came in. Slide along and pick a piece.</p>
        </div>
        <div className="hidden gap-2 md:flex">
          <button onClick={() => scroll(-1)} aria-label="Previous items" className="flex h-12 w-12 items-center justify-center border border-ink transition-colors hover:bg-ink hover:text-paper"><ArrowLeft size={18} strokeWidth={1.4} /></button>
          <button onClick={() => scroll(1)} aria-label="Next items" className="flex h-12 w-12 items-center justify-center border border-ink transition-colors hover:bg-ink hover:text-paper"><ArrowRight size={18} strokeWidth={1.4} /></button>
        </div>
      </div>

      {products.length === 0 ? (
        <p className="px-5 text-sm text-ash md:px-10">The rail is empty. Add and publish products in the admin dashboard and they will hang here.</p>
      ) : (
        <div ref={ref} className="no-scrollbar snap-x snap-proximity overflow-x-auto overflow-y-hidden pb-4" tabIndex={0} aria-label="Clothing rail, scroll horizontally">
          <div className="relative w-max min-w-full px-5 md:px-10">
            <div className="absolute left-0 right-0 top-0 h-[3px] bg-ink" aria-hidden />
            <ul className="flex gap-4 pt-[3px] md:gap-8">
              {products.map((p, i) => (
                <RailItem key={p.id} product={p} index={i} />
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
