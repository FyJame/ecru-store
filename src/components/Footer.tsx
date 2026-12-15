import Link from "next/link";
import { BRAND, CONTACT_EMAIL, SOCIALS } from "@/lib/config";

export function Footer() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-16 md:grid-cols-[2fr_1fr_1fr_1fr] md:px-10">
        <div>
          <p className="font-display text-6xl leading-none md:text-8xl">{BRAND}</p>
          <p className="mt-6 max-w-xs text-sm text-paper/60">Clothing cut simply and made to be worn for years.</p>
        </div>
        <div className="text-sm">
          <p className="mb-4 text-paper/50">Shop</p>
          <ul className="space-y-2">
            <li><Link href="/shop" className="link-u">All products</Link></li>
            <li><Link href="/collections" className="link-u">Collections</Link></li>
            <li><Link href="/cart" className="link-u">Cart</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-4 text-paper/50">Follow</p>
          <ul className="space-y-2">
            {SOCIALS.map((s) => (
              <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer" className="link-u">{s.label}</a></li>
            ))}
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-4 text-paper/50">Contact</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="link-u">{CONTACT_EMAIL}</a>
        </div>
      </div>
      <div className="border-t border-paper/15 px-5 py-5 text-xs text-paper/50 md:px-10">
        © {new Date().getFullYear()} {BRAND}. All rights reserved.
      </div>
    </footer>
  );
}
