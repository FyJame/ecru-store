import Link from "next/link";
import { ClothingRail } from "@/components/ClothingRail";
import { ProductImage } from "@/components/ProductImage";
import { formatPrice } from "@/lib/config";
import { getCollections, getProducts } from "@/lib/data";
export const dynamic = "force-dynamic";
export default async function HomePage() {
  const [collections, products] = await Promise.all([getCollections(), getProducts({ limit: 12 })]);
  const latest = collections[0];
  return (
    <>
      <ClothingRail products={products} subtitle={latest?.description || undefined} />
      <section className="border-b border-mist bg-bone py-16 md:py-24" aria-labelledby="never-basic-heading">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-5 md:flex-row md:items-end md:px-10">
          <div>
            <h2 id="never-basic-heading" className="font-display text-4xl leading-none tracking-tight text-ink md:text-6xl">Never Basic</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ash">Designed for those who never follow the crowd. Tap a piece on the rail to take it to checkout.</p>
          </div>
          <a href="#pieces" className="inline-flex items-center justify-center bg-ink px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-paper transition-opacity hover:opacity-85">Shop Now</a>
        </div>
      </section>
      <section id="pieces" className="scroll-mt-16 py-16 md:py-24" aria-labelledby="pieces-heading">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <div className="mb-10 flex flex-col justify-between gap-2 border-b border-mist pb-6 sm:flex-row sm:items-end">
            <div>
              <h2 id="pieces-heading" className="font-display text-3xl text-ink md:text-5xl">The pieces</h2>
              <p className="mt-2 text-sm text-ash">{products.length > 0 ? `${products.length} ${products.length === 1 ? "piece" : "pieces"}, one limited release.` : "Limited release pieces will appear here once published."}</p>
            </div>
          </div>
          {products.length > 0 && (
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => {
                const img = product.product_images[0]?.url;
                return (
                  <Link key={product.id} href={`/checkout/${product.slug}`} className="group flex flex-col">
                    <div className="aspect-[3/4] overflow-hidden border border-mist bg-bone">
                      <ProductImage src={img} alt={product.name} label={product.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    </div>
                    <div className="mt-4 flex flex-1 flex-col justify-between space-y-3">
                      <div>
                        <h3 className="font-medium text-ink">{product.name}</h3>
                        <p className="mt-0.5 text-xs text-ash">{[product.category, formatPrice(product.price)].filter(Boolean).join(" · ")}</p>
                        {product.description && <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ash">{product.description}</p>}
                      </div>
                      <div className="flex items-center justify-between border-t border-mist pt-3 text-xs">
                        <span className="text-ash">{formatPrice(product.price)}</span>
                        <span className="font-medium text-ink transition-transform duration-200 group-hover:translate-x-1">Checkout →</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
