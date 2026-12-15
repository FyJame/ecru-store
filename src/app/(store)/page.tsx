import Link from "next/link";
import { Hero } from "@/components/Hero";
import { ClothingRail } from "@/components/ClothingRail";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { getCollections, getProducts } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [collections, newest, featured] = await Promise.all([
    getCollections(),
    getProducts({ limit: 12 }),
    getProducts({ featured: true, limit: 4 }),
  ]);
  const latest = collections[0];
  const latestProducts = latest ? await getProducts({ collectionId: latest.id, limit: 4 }) : [];

  const heroImage = latest?.image_url ?? featured[0]?.product_images[0]?.url ?? newest[0]?.product_images[0]?.url ?? null;

  return (
    <>
      <Hero
        image={heroImage}
        title={latest ? latest.name : "Clothing for the long season"}
        text={latest?.description || "Heavy cotton, wool and linen, cut simply and made to be worn for years."}
        href={latest ? `/collections/${latest.slug}` : "/shop"}
        cta={latest ? "Shop the collection" : "Shop all"}
      />

      <ClothingRail products={newest} />

      {latest && (
        <section className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28" aria-labelledby="new-collection">
          <div className="grid gap-10 md:grid-cols-[5fr_7fr] md:gap-16">
            <div className="flex flex-col justify-between">
              <div>
                <h2 id="new-collection" className="font-display text-4xl md:text-6xl">New collection</h2>
                <p className="mt-6 font-display text-2xl italic">{latest.name}</p>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-ash">{latest.description}</p>
              </div>
              <Link href={`/collections/${latest.slug}`} className="btn-ghost mt-10 w-fit">View the collection</Link>
            </div>
            <div className="aspect-[4/3] overflow-hidden bg-bone">
              <ProductImage src={latest.image_url} alt={latest.name} className="h-full w-full" />
            </div>
          </div>
          {latestProducts.length > 0 && (
            <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {latestProducts.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>
      )}

      {featured.length > 0 && (
        <section className="border-t border-mist" aria-labelledby="featured">
          <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28">
            <div className="mb-12 flex items-end justify-between">
              <h2 id="featured" className="font-display text-4xl md:text-6xl">Featured</h2>
              <Link href="/shop" className="link-u text-sm">Shop all</Link>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {featured.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      <section id="story" className="scroll-mt-16 bg-sand" aria-labelledby="story-title">
        <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-24 md:grid-cols-2 md:gap-20 md:px-10 md:py-36">
          <h2 id="story-title" className="font-display text-4xl leading-[1.08] md:text-7xl">
            We make fewer things, and we make them properly.
          </h2>
          <div className="max-w-lg space-y-6 self-end text-base leading-relaxed">
            <p>Each season starts with a fabric, not a trend. We pick mills that weave slowly, then cut shapes plain enough that you can wear them with anything you already own.</p>
            <p>Our pieces are made in small runs. When a size sells out, it is gone until the next run, which keeps us from making what nobody needs.</p>
            <p>Wear it hard. Wash it. Mend it. Good clothes are meant to look better at year five than they did on day one.</p>
          </div>
        </div>
      </section>
    </>
  );
}
