import { publicClient } from "@/lib/supabase/public";
import { SIZE_ORDER } from "@/lib/config";
import type { Collection, Product } from "@/lib/types";

const SELECT = "*, product_images(*), product_sizes(*)";

export function normalizeProduct(p: any): Product {
  return {
    ...p,
    price: Number(p.price),
    colors: Array.isArray(p.colors) ? p.colors : [],
    product_images: [...(p.product_images ?? [])].sort((a: any, b: any) => a.position - b.position),
    product_sizes: [...(p.product_sizes ?? [])].sort(
      (a: any, b: any) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size)
    ),
  };
}

export async function getProducts(opts: {
  featured?: boolean;
  collectionId?: string;
  category?: string;
  limit?: number;
  excludeId?: string;
} = {}): Promise<Product[]> {
  let q = publicClient().from("products").select(SELECT).eq("published", true).order("created_at", { ascending: false });
  if (opts.featured) q = q.eq("featured", true);
  if (opts.collectionId) q = q.eq("collection_id", opts.collectionId);
  if (opts.category) q = q.eq("category", opts.category);
  if (opts.excludeId) q = q.neq("id", opts.excludeId);
  if (opts.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  if (error) console.error("getProducts", error.message);
  return (data ?? []).map(normalizeProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data } = await publicClient().from("products").select(SELECT).eq("slug", slug).eq("published", true).maybeSingle();
  return data ? normalizeProduct(data) : null;
}

export async function getCategories(): Promise<string[]> {
  const { data } = await publicClient().from("products").select("category").eq("published", true);
  return Array.from(new Set((data ?? []).map((r: any) => r.category))).sort();
}

export async function getCollections(): Promise<Collection[]> {
  const { data, error } = await publicClient()
    .from("collections")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) console.error("getCollections", error.message);
  return (data ?? []) as Collection[];
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  const { data } = await publicClient().from("collections").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  return (data as Collection) ?? null;
}

export const totalStock = (p: Product) => p.product_sizes.reduce((s, x) => s + x.stock, 0);
