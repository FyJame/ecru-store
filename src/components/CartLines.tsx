"use client";

import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/config";
import { ProductImage } from "./ProductImage";

export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { items, setQty, remove } = useCart();
  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="font-display text-3xl">Your cart is empty</p>
        <Link href="/shop" onClick={onNavigate} className="btn mt-8">Browse the shop</Link>
      </div>
    );
  }
  return (
    <ul className="divide-y divide-mist">
      {items.map((i) => (
        <li key={i.key} className="flex gap-4 py-5">
          <Link href={`/product/${i.slug}`} onClick={onNavigate} className="w-24 shrink-0">
            <ProductImage src={i.image} alt={i.name} className="aspect-[3/4] w-full" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex justify-between gap-3">
              <Link href={`/product/${i.slug}`} onClick={onNavigate} className="truncate text-sm">{i.name}</Link>
              <span className="text-sm">{formatPrice(i.price * i.qty)}</span>
            </div>
            <p className="mt-1 text-xs text-ash">{i.color ? `${i.color}, ` : ""}Size {i.size}</p>
            <div className="mt-auto flex items-center justify-between pt-3">
              <div className="flex items-center border border-mist">
                <button className="flex h-9 w-9 items-center justify-center" onClick={() => setQty(i.key, i.qty - 1)} aria-label="Decrease quantity"><Minus size={14} /></button>
                <span className="w-8 text-center text-sm" aria-live="polite">{i.qty}</span>
                <button className="flex h-9 w-9 items-center justify-center disabled:opacity-30" disabled={i.qty >= i.maxStock} onClick={() => setQty(i.key, i.qty + 1)} aria-label="Increase quantity"><Plus size={14} /></button>
              </div>
              <button onClick={() => remove(i.key)} className="text-xs text-ash link-u">Remove</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
