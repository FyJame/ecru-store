import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publicClient } from "@/lib/supabase/public";
import { formatPrice } from "@/lib/config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

export default async function OrderPage({ params }: { params: { id: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { data } = await publicClient().rpc("get_order", { oid: params.id });
  if (!data) notFound();
  const o = data as any;
  return (
    <div className="mx-auto max-w-2xl px-5 py-16 md:py-24">
      <h1 className="font-display text-5xl md:text-6xl">Thank you, {String(o.customer_name).split(" ")[0]}</h1>
      <p className="mt-4 text-ash">Order {o.order_number} is in. We will email you shortly to confirm it and arrange payment and delivery.</p>
      <ul className="mt-10 divide-y divide-mist border-y border-mist">
        {o.items.map((i: any, idx: number) => (
          <li key={idx} className="flex justify-between py-4 text-sm">
            <span>{i.name} <span className="text-ash">({i.color ? `${i.color}, ` : ""}{i.size}) x {i.quantity}</span></span>
            <span>{formatPrice(Number(i.price) * i.quantity)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-between text-lg"><span>Total</span><span>{formatPrice(Number(o.total))}</span></div>
      <Link href="/shop" className="btn-ghost mt-10">Keep shopping</Link>
    </div>
  );
}
