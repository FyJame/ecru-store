"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/config";
import { CartLines } from "./CartLines";

export function CartDrawer() {
  const { open, setOpen, items, subtotal, count } = useCart();
  const close = () => setOpen(false);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-ink/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <motion.aside
            role="dialog"
            aria-label="Shopping cart"
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-paper"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", ease: [0.32, 0.72, 0, 1], duration: 0.45 }}
          >
            <div className="flex items-center justify-between border-b border-mist px-6 py-4">
              <h2 className="font-display text-2xl">Cart ({count})</h2>
              <button onClick={close} aria-label="Close cart" className="flex h-11 w-11 items-center justify-center"><X size={22} strokeWidth={1.4} /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-6">
              <CartLines onNavigate={close} />
            </div>
            {items.length > 0 && (
              <div className="border-t border-mist px-6 py-5">
                <div className="mb-1 flex justify-between text-sm"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                <p className="mb-4 text-xs text-ash">Shipping is arranged after you place your order.</p>
                <Link href="/checkout" onClick={close} className="btn w-full">Checkout</Link>
                <Link href="/cart" onClick={close} className="mt-3 block text-center text-sm link-u">View full cart</Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
