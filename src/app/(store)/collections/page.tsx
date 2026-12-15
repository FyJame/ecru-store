import type { Metadata } from "next";
import Link from "next/link";
import { ProductImage } from "@/components/ProductImage";
import { getCollections } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Collections" };

export default async function CollectionsPage() {
  const collections = await getCollections();
  return (
    <div className="mx-auto max-w-[1600px] px-5 py-14 md:px-10 md:py-20">
      <h1 className="font-display text-5xl md:text-7xl">Collections</h1>
      {collections.length === 0 ? (
        <p className="mt-16 text-ash">No collections are published yet.</p>
      ) : (
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {collections.map((c) => (
            <Link key={c.id} href={`/collections/${c.slug}`} className="group block">
              <div className="aspect-[4/5] overflow-hidden bg-bone">
                <ProductImage src={c.image_url} alt={c.name} label={c.name} className="h-full w-full transition-transform duration-700 group-hover:scale-105" />
              </div>
              <p className="mt-4 font-display text-3xl">{c.name}</p>
              <p className="mt-1 max-w-md text-sm text-ash">{c.description}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
