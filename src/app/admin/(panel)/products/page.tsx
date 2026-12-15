"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { formatPrice } from "@/lib/config";
import { normalizeProduct } from "@/lib/data";
import type { Product } from "@/lib/types";
import { ProductImage } from "@/components/ProductImage";

export default function AdminProducts() {
  const supabase = createClient();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("products").select("*, product_images(*), product_sizes(*)").order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setProducts((data ?? []).map(normalizeProduct));
  }, [supabase]);

  useEffect(() => { load(); }, [load]);

  async function toggle(p: Product, field: "published" | "featured") {
    const { error } = await supabase.from("products").update({ [field]: !p[field] }).eq("id", p.id);
    if (error) return setError(error.message);
    setProducts((prev) => prev!.map((x) => (x.id === p.id ? { ...x, [field]: !p[field] } : x)));
  }

  async function remove(p: Product) {
    if (!window.confirm(`Delete "${p.name}"? This also deletes its images and cannot be undone.`)) return;
    const paths = p.product_images.map((i) => i.path).filter(Boolean);
    if (paths.length) await supabase.storage.from("product-images").remove(paths);
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) return setError(error.message);
    setProducts((prev) => prev!.filter((x) => x.id !== p.id));
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl">Products</h1>
        <Link href="/admin/products/new" className="btn">Add product</Link>
      </div>
      {error && <p className="mb-4 border border-red-700 bg-paper p-3 text-sm text-red-700" role="alert">{error}</p>}
      {products === null ? <p className="text-sm text-ash">Loading...</p> : products.length === 0 ? (
        <div className="bg-paper p-10 text-center">
          <p className="font-display text-2xl">No products yet</p>
          <Link href="/admin/products/new" className="btn mt-6">Add your first product</Link>
        </div>
      ) : (
        <div className="overflow-x-auto bg-paper">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-mist text-xs text-ash">
              <tr><th className="p-4 font-normal">Product</th><th className="font-normal">Price</th><th className="font-normal">Stock</th><th className="font-normal">Published</th><th className="font-normal">Featured</th><th className="p-4 text-right font-normal">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-mist">
              {products.map((p) => {
                const stock = p.product_sizes.reduce((n, s) => n + s.stock, 0);
                return (
                  <tr key={p.id}>
                    <td className="p-4">
                      <div className="flex items-center gap-4">
                        <ProductImage src={p.product_images[0]?.url} alt="" label="" className="aspect-[3/4] w-12 shrink-0" />
                        <div><p>{p.name}</p><p className="text-xs text-ash">{p.category}</p></div>
                      </div>
                    </td>
                    <td>{formatPrice(p.price)}</td>
                    <td className={stock === 0 ? "text-red-700" : ""}>{stock === 0 ? "Sold out" : stock}</td>
                    <td><Switch on={p.published} label={`Published: ${p.name}`} onClick={() => toggle(p, "published")} /></td>
                    <td><Switch on={p.featured} label={`Featured: ${p.name}`} onClick={() => toggle(p, "featured")} /></td>
                    <td className="p-4 text-right">
                      <Link href={`/admin/products/${p.id}`} className="link-u mr-4">Edit</Link>
                      <button onClick={() => remove(p)} className="text-red-700 link-u">Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Switch({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={onClick} className={`relative h-6 w-11 transition-colors ${on ? "bg-ink" : "bg-mist"}`}>
      <span className={`absolute top-1 h-4 w-4 bg-paper transition-all ${on ? "left-6" : "left-1"}`} />
    </button>
  );
}
