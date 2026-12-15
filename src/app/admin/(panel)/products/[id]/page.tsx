import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizeProduct } from "@/lib/data";
import { ProductForm } from "@/components/admin/ProductForm";
import type { Collection } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditProduct({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const [{ data: product }, { data: collections }] = await Promise.all([
    supabase.from("products").select("*, product_images(*), product_sizes(*)").eq("id", params.id).maybeSingle(),
    supabase.from("collections").select("*").order("created_at", { ascending: false }),
  ]);
  if (!product) notFound();
  return (
    <div>
      <h1 className="mb-8 font-display text-4xl">Edit product</h1>
      <ProductForm initial={normalizeProduct(product)} collections={(collections ?? []) as Collection[]} />
    </div>
  );
}
