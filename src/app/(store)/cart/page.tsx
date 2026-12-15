"use client";

import Link from "next/link";
import { CartLines } from "@/components/CartLines";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/config";

export default function CartPage() {
  const { items, subtotal } = useCart();
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 md:py-20">
      <h1 className="font-display text-5xl md:text-6xl">Cart</h1>
      <div className="mt-8"><CartLines /></div>
      {items.length > 0 && (
        <div className="mt-8 border-t border-ink pt-6">
          <div className="flex justify-between text-lg"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <p className="mt-2 text-sm text-ash">Shipping is arranged after you place your order.</p>
          <Link href="/checkout" className="btn mt-6 w-full">Go to checkout</Link>
        </div>
      )}
    </div>
  );
}
