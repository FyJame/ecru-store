import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { getCollectionBySlug, getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const c = await getCollectionBySlug(params.slug);
  return { title: c?.name ?? "Collection" };
}

export default async function CollectionPage({ params }: { params: { slug: string } }) {
  const collection = await getCollectionBySlug(params.slug);
  if (!collection) notFound();
  const products = await getProducts({ collectionId: collection.id });

  return (
    <>
      <section className="relative">
        <div className="h-[55svh] min-h-[360px] w-full overflow-hidden bg-sand">
          <ProductImage src={collection.image_url} alt={collection.name} className="h-full w-full" label="" />
        </div>
      </section>
      <div className="mx-auto max-w-[1600px] px-5 py-14 md:px-10 md:py-20">
        <h1 className="font-display text-5xl md:text-7xl">{collection.name}</h1>
        <p className="mt-5 max-w-xl text-ash">{collection.description}</p>
        {products.length === 0 ? (
          <p className="mt-16 text-ash">No pieces in this collection yet.</p>
        ) : (
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </>
  );
}
