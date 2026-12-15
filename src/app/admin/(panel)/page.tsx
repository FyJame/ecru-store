import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const supabase = createClient();
  const [products, published, pending, orders, low, recent] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("published", true),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("orders").select("total,status"),
    supabase.from("product_sizes").select("size,stock,products(id,name)").lte("stock", 3).order("stock").limit(8),
    supabase.from("orders").select("id,order_number,customer_name,total,status,created_at").order("created_at", { ascending: false }).limit(6),
  ]);

  const revenue = (orders.data ?? []).filter((o: any) => o.status !== "cancelled").reduce((n: number, o: any) => n + Number(o.total), 0);
  const stats = [
    { label: "Products", value: products.count ?? 0 },
    { label: "Published", value: published.count ?? 0 },
    { label: "Pending orders", value: pending.count ?? 0 },
    { label: "Revenue (excl. cancelled)", value: formatPrice(revenue) },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl">Overview</h1>
        <Link href="/admin/products/new" className="btn">Add product</Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-paper p-5">
            <p className="text-xs text-ash">{s.label}</p>
            <p className="mt-2 font-display text-4xl">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="bg-paper p-6">
          <h2 className="mb-4 font-display text-2xl">Recent orders</h2>
          {(recent.data ?? []).length === 0 ? <p className="text-sm text-ash">No orders yet.</p> : (
            <ul className="divide-y divide-mist text-sm">
              {recent.data!.map((o: any) => (
                <li key={o.id} className="flex items-center justify-between py-3">
                  <span>{o.order_number} <span className="text-ash">{o.customer_name}</span></span>
                  <span className="text-right">{formatPrice(Number(o.total))} <span className="ml-2 text-xs text-ash">{o.status}</span></span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/admin/orders" className="link-u mt-4 inline-block text-sm">All orders</Link>
        </section>

        <section className="bg-paper p-6">
          <h2 className="mb-4 font-display text-2xl">Low stock</h2>
          {(low.data ?? []).length === 0 ? <p className="text-sm text-ash">Every size has more than 3 in stock.</p> : (
            <ul className="divide-y divide-mist text-sm">
              {low.data!.map((r: any, i: number) => {
                const p = Array.isArray(r.products) ? r.products[0] : r.products;
                return (
                  <li key={i} className="flex justify-between py-3">
                    <Link href={`/admin/products/${p?.id}`} className="link-u">{p?.name} ({r.size})</Link>
                    <span className={r.stock === 0 ? "text-red-700" : ""}>{r.stock === 0 ? "Sold out" : `${r.stock} left`}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
