"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { formatPrice } from "@/lib/config";
import type { Order } from "@/lib/types";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;

export default function AdminOrders() {
  const supabase = createClient();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setOrders((data ?? []).map((o: any) => ({ ...o, total: Number(o.total) })));
  }, [supabase]);

  useEffect(() => { load(); }, [load]);

  async function setStatus(o: Order, status: Order["status"]) {
    if (status === "cancelled" && !window.confirm("Cancel this order? The items go back into stock.")) return;
    const { error } = await supabase.from("orders").update({ status }).eq("id", o.id);
    if (error) return setError(error.message);
    load();
  }

  const shown = (orders ?? []).filter((o) => filter === "all" || o.status === filter);

  return (
    <div>
      <h1 className="mb-6 font-display text-4xl">Orders</h1>
      <div className="mb-6 flex flex-wrap gap-2 text-sm">
        {["all", ...STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)} aria-pressed={filter === s} className={`border px-4 py-2 capitalize ${filter === s ? "border-ink bg-ink text-paper" : "border-mist bg-paper hover:border-ink"}`}>{s}</button>
        ))}
      </div>
      {error && <p className="mb-4 border border-red-700 bg-paper p-3 text-sm text-red-700" role="alert">{error}</p>}
      {orders === null ? <p className="text-sm text-ash">Loading...</p> : shown.length === 0 ? (
        <p className="bg-paper p-10 text-center text-ash">No orders here.</p>
      ) : (
        <ul className="space-y-3">
          {shown.map((o) => (
            <li key={o.id} className="bg-paper">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 p-4 text-sm">
                <button onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id} className="min-w-32 text-left link-u">{o.order_number}</button>
                <span className="flex-1">{o.customer_name}</span>
                <span className="text-ash">{new Date(o.created_at).toLocaleDateString()}</span>
                <span>{formatPrice(o.total)}</span>
                <label className="sr-only" htmlFor={`st-${o.id}`}>Status</label>
                <select id={`st-${o.id}`} value={o.status} onChange={(e) => setStatus(o, e.target.value as Order["status"])} className="field !w-auto !py-2 capitalize">
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {open === o.id && (
                <div className="grid gap-6 border-t border-mist p-4 text-sm md:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs text-ash">Customer</p>
                    <p>{o.customer_name}</p>
                    <p><a className="link-u" href={`mailto:${o.email}`}>{o.email}</a></p>
                    {o.phone && <p>{o.phone}</p>}
                    <p className="mt-2">{o.address}</p>
                    <p>{[o.city, o.country].filter(Boolean).join(", ")}</p>
                    {o.notes && <p className="mt-2 text-ash">Note: {o.notes}</p>}
                  </div>
                  <div>
                    <p className="mb-2 text-xs text-ash">Items</p>
                    <ul className="divide-y divide-mist">
                      {o.order_items.map((i) => (
                        <li key={i.id} className="flex justify-between py-2"><span>{i.name} <span className="text-ash">({i.color ? `${i.color}, ` : ""}{i.size}) x {i.quantity}</span></span><span>{formatPrice(Number(i.price) * i.quantity)}</span></li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
