"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { BRAND } from "@/lib/config";
import type { Collection } from "@/lib/types";

export function Header({ collections }: { collections: Collection[] }) {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menu]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-mist bg-paper/90 backdrop-blur">
        <div className="mx-auto grid h-16 max-w-[1600px] grid-cols-3 items-center px-5 md:px-10">
          <nav className="hidden items-center gap-8 text-sm md:flex" aria-label="Main">
            <Link href="/shop" className="link-u">Shop</Link>
            <Link href="/collections" className="link-u">Collections</Link>
            <Link href="/#story" className="link-u">Story</Link>
          </nav>
          <button className="-ml-2 flex h-11 w-11 items-center md:hidden" onClick={() => setMenu(true)} aria-label="Open menu">
            <Menu size={22} strokeWidth={1.4} />
          </button>

          <Link href="/" className="justify-self-center font-display text-3xl leading-none tracking-tight" aria-label={`${BRAND} home`}>
            {BRAND}
          </Link>

          <div className="flex justify-end">
            <button onClick={() => setOpen(true)} className="-mr-2 flex h-11 items-center gap-2 px-2 text-sm" aria-label={`Open cart, ${count} items`}>
              <span className="hidden sm:inline">Cart</span>
              <span className="relative">
                <ShoppingBag size={21} strokeWidth={1.4} />
                {count > 0 && (
                  <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] text-paper">{count}</span>
                )}
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col bg-bone px-6 py-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-3xl">{BRAND}</span>
              <button onClick={() => setMenu(false)} aria-label="Close menu" className="flex h-11 w-11 items-center justify-center">
                <X size={24} strokeWidth={1.4} />
              </button>
            </div>
            <nav className="mt-16 flex flex-col gap-5 font-display text-5xl" onClick={() => setMenu(false)}>
              <Link href="/shop">Shop</Link>
              <Link href="/collections">Collections</Link>
              <Link href="/#story">Story</Link>
              <Link href="/cart">Cart</Link>
            </nav>
            {collections.length > 0 && (
              <div className="mt-auto text-sm text-ash" onClick={() => setMenu(false)}>
                <p className="mb-2">Now showing</p>
                <ul className="space-y-1 text-ink">
                  {collections.slice(0, 4).map((c) => (
                    <li key={c.id}><Link href={`/collections/${c.slug}`} className="link-u">{c.name}</Link></li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
