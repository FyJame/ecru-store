import { notFound } from "next/navigation";
import { DirectCheckout } from "@/components/DirectCheckout";
import { getProductBySlug } from "@/lib/data";
export const dynamic = "force-dynamic";
export default async function DirectCheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  return <DirectCheckout product={product} />;
}
