"use client";
import Link from "next/link";
import { BRAND } from "@/lib/config";
import type { Collection } from "@/lib/types";
export function Header({ collections }: { collections: Collection[] }) {
  const dropLabel = collections[0]?.name || "Limited release / June 2026";
  return (
    <header className="sticky top-0 z-40 border-b border-mist bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-5 text-xs tracking-wide md:px-10">
        <Link href="/" className="font-medium text-ink transition-opacity hover:opacity-70">{BRAND} — The New Era</Link>
        <div className="flex items-center gap-6 text-ash">
          <Link href="/#pieces" className="hidden transition-colors hover:text-ink sm:inline">The pieces</Link>
          <span>{dropLabel}</span>
        </div>
      </div>
    </header>
  );
}
