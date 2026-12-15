import { CartProvider } from "@/lib/cart";
import { Header } from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { getCollections } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const collections = await getCollections();
  return (
    <CartProvider>
      <Header collections={collections} />
      <CartDrawer />
      <main>{children}</main>
      <Footer />
    </CartProvider>
  );
}
