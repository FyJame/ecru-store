import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/ProductForm";
import type { Collection } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function NewProduct() {
  const { data } = await createClient().from("collections").select("*").order("created_at", { ascending: false });
  return (
    <div>
      <h1 className="mb-8 font-display text-4xl">New product</h1>
      <ProductForm collections={(data ?? []) as Collection[]} />
    </div>
  );
}
