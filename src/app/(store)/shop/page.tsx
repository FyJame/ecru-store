import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop" };

export default async function ShopPage({ searchParams }: { searchParams: { category?: string } }) {
  const category = searchParams.category;
  const [products, categories] = await Promise.all([getProducts({ category }), getCategories()]);

  return (
    <div className="mx-auto max-w-[1600px] px-5 py-14 md:px-10 md:py-20">
      <h1 className="font-display text-5xl md:text-7xl">{category ?? "Shop"}</h1>
      <nav className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm" aria-label="Categories">
        <Link href="/shop" className={!category ? "underline underline-offset-8" : "text-ash hover:text-ink"}>All</Link>
        {categories.map((c) => (
          <Link key={c} href={`/shop?category=${encodeURIComponent(c)}`} className={category === c ? "underline underline-offset-8" : "text-ash hover:text-ink"}>{c}</Link>
        ))}
      </nav>
      {products.length === 0 ? (
        <p className="mt-16 text-ash">Nothing here yet. Check back soon.</p>
      ) : (
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
