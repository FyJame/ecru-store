import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ProductView } from "@/components/ProductView";
import { getProductBySlug, getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getProductBySlug(params.slug);
  return {
    title: p?.name ?? "Product",
    description: p?.description.slice(0, 160),
    openGraph: p?.product_images[0] ? { images: [p.product_images[0].url] } : undefined,
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();
  const related = await getProducts({
    category: product.category,
    excludeId: product.id,
    limit: 4,
  });

  return (
    <>
      <ProductView product={product} />
      {related.length > 0 && (
        <section className="border-t border-mist">
          <div className="mx-auto max-w-[1600px] px-5 py-16 md:px-10">
            <h2 className="mb-10 font-display text-3xl md:text-4xl">More {product.category.toLowerCase()}</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
