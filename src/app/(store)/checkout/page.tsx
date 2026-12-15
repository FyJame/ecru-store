"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/config";
import { ProductImage } from "@/components/ProductImage";

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const customer = Object.fromEntries(f.entries());
    const supabase = createClient();
    const { data, error } = await supabase.rpc("place_order", {
      customer,
      items: items.map((i) => ({ product_id: i.productId, size: i.size, color: i.color, qty: i.qty })),
    });
    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }
    clear();
    router.push(`/order/${(data as { id: string }).id}`);
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-display text-5xl">Nothing to check out</h1>
        <p className="mt-4 text-ash">Your cart is empty.</p>
        <Link href="/shop" className="btn mt-8">Browse the shop</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-14 md:grid-cols-[1.2fr_1fr] md:gap-20 md:py-20">
      <form onSubmit={onSubmit} className="space-y-5">
        <h1 className="font-display text-5xl">Checkout</h1>
        <p className="text-sm text-ash">Place your order and we will email you to confirm it and arrange payment and delivery.</p>
        <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required autoComplete="name" className="field" /></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="field" /></div>
          <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" autoComplete="tel" className="field" /></div>
        </div>
        <div><label className="label" htmlFor="address">Address</label><input id="address" name="address" required autoComplete="street-address" className="field" /></div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="city">City</label><input id="city" name="city" required autoComplete="address-level2" className="field" /></div>
          <div><label className="label" htmlFor="country">Country</label><input id="country" name="country" required autoComplete="country-name" className="field" /></div>
        </div>
        <div><label className="label" htmlFor="notes">Order notes (optional)</label><textarea id="notes" name="notes" rows={3} className="field" /></div>
        {error && <p className="border border-red-700 p-3 text-sm text-red-700" role="alert">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? "Placing order..." : `Place order, ${formatPrice(subtotal)}`}</button>
      </form>

      <aside className="h-fit bg-bone p-6 md:sticky md:top-24">
        <h2 className="font-display text-2xl">Your order</h2>
        <ul className="mt-5 space-y-4">
          {items.map((i) => (
            <li key={i.key} className="flex gap-4">
              <ProductImage src={i.image} alt={i.name} className="aspect-[3/4] w-16 shrink-0" />
              <div className="flex-1 text-sm">
                <p>{i.name}</p>
                <p className="text-xs text-ash">{i.color ? `${i.color}, ` : ""}Size {i.size}, qty {i.qty}</p>
              </div>
              <p className="text-sm">{formatPrice(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-between border-t border-ink/20 pt-4"><span>Total</span><span>{formatPrice(subtotal)}</span></div>
      </aside>
    </div>
  );
}
