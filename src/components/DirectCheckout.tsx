"use client";
import Link from "next/link";
import { useState } from "react";
import { BRAND, TELEGRAM_HANDLE, formatPrice } from "@/lib/config";
import type { Product } from "@/lib/types";
import { ProductImage } from "./ProductImage";
function Hanger() {
  return (<svg viewBox="0 0 120 44" className="mx-auto block w-28 text-ink/85" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M60 0v6a6.5 6.5 0 1 1-6.5 6.5" /><path d="M60 20 8 42h104Z" /></svg>);
}
export function DirectCheckout({ product }: { product: Product }) {
  const sizes = product.product_sizes.length > 0 ? product.product_sizes.map((s) => s.size) : ["44", "46", "48", "50", "52"];
  const [selectedSize, setSelectedSize] = useState<string>(sizes[0] ?? "M");
  const [activeImage, setActiveImage] = useState<number>(0);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [postcode, setPostcode] = useState("");
  const [country, setCountry] = useState("Cambodia");
  const [error, setError] = useState("");
  const images = product.product_images;
  const currentImg = images[activeImage]?.url ?? images[0]?.url ?? null;
  const priceText = formatPrice(product.price);
  function handleTelegramOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim() || !fullName.trim() || !street.trim() || !city.trim()) {
      setError("Please fill in your phone number, full name, street address, and city.");
      return;
    }
    setError("");
    const lines = [`New Order — ${BRAND}`, `Piece: ${product.name}`, `Price: ${priceText}`, `Size: ${selectedSize}`, "", "Contact:", `• Phone: ${phone.trim()}`, ...(email.trim() ? [`• Email: ${email.trim()}`] : []), "", "Delivery:", `• Name: ${fullName.trim()}`, `• Address: ${street.trim()}`, `• City: ${city.trim()}${postcode.trim() ? `, ${postcode.trim()}` : ""}`, `• Country: ${country.trim() || "Cambodia"}`];
    const handle = TELEGRAM_HANDLE.replace(/^@/, "");
    window.open(`https://t.me/${handle}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
  }
  return (
    <div className="mx-auto max-w-[1440px] px-5 py-8 md:px-10 md:py-14">
      <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="flex flex-col items-center">
          <div className="w-full max-w-[540px] border border-mist bg-bone px-6 pt-6 pb-10">
            <Hanger />
            <div className="-mt-1 aspect-[3/4] overflow-hidden bg-paper"><ProductImage src={currentImg} alt={`${product.name} on a hanger`} label={product.name} className="h-full w-full object-cover" /></div>
          </div>
          {images.length > 1 && (<div className="mt-4 flex gap-3">{images.map((img, idx) => (<button key={img.id} type="button" onClick={() => setActiveImage(idx)} className={`h-16 w-14 overflow-hidden border transition-opacity ${activeImage === idx ? "border-ink opacity-100" : "border-mist opacity-60 hover:opacity-100"}`} aria-label={`View angle ${idx + 1}`}><ProductImage src={img.url} alt="" className="h-full w-full object-cover" /></button>))}</div>)}
        </div>
        <div className="max-w-xl">
          <Link href="/" className="inline-block text-xs text-ash transition-colors hover:text-ink">← Back to the rail</Link>
          <div className="mt-6 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-ash"><span>{BRAND}</span>{product.category && (<><span>·</span><span>{product.category}</span></>)}</div>
          <h1 className="mt-2 font-display text-3xl leading-tight text-ink md:text-5xl">{product.name}</h1>
          {product.description && <p className="mt-4 text-sm leading-relaxed text-ash">{product.description}</p>}
          <div className="mt-6 divide-y divide-mist border-y border-mist text-xs">
            <div className="flex items-center justify-between py-3"><span className="text-ash">Release</span><span className="font-medium text-ink">Limited Edition · June 2026</span></div>
            <div className="flex items-center justify-between py-3"><span className="text-ash">Price</span><span className="font-medium text-ink">{priceText}</span></div>
          </div>
          <form onSubmit={handleTelegramOrder} className="mt-7 space-y-6">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-ink">Size</label>
              <div className="mt-2.5 flex flex-wrap gap-2">{sizes.map((size) => (<button key={size} type="button" onClick={() => setSelectedSize(size)} className={`min-w-[3rem] border px-3.5 py-2 text-xs font-medium transition-colors ${selectedSize === size ? "border-ink bg-ink text-paper" : "border-mist bg-paper text-ink hover:border-ink"}`}>{size}</button>))}</div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-wider text-ink">Contact</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input type="tel" required placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border border-mist bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ash focus:border-ink focus:outline-none" />
                <input type="email" placeholder="Email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-mist bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ash focus:border-ink focus:outline-none" />
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-wider text-ink">Delivery</p>
              <input type="text" required placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full border border-mist bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ash focus:border-ink focus:outline-none" />
              <input type="text" required placeholder="Street address" value={street} onChange={(e) => setStreet(e.target.value)} className="w-full border border-mist bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ash focus:border-ink focus:outline-none" />
              <div className="grid gap-3 sm:grid-cols-3">
                <input type="text" required placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="w-full border border-mist bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ash focus:border-ink focus:outline-none" />
                <input type="text" placeholder="Postcode" value={postcode} onChange={(e) => setPostcode(e.target.value)} className="w-full border border-mist bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ash focus:border-ink focus:outline-none" />
                <input type="text" required placeholder="Country" value={country} onChange={(e) => setCountry(e.target.value)} className="w-full border border-mist bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ash focus:border-ink focus:outline-none" />
              </div>
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <div className="space-y-3 pt-2">
              <button type="submit" className="flex w-full items-center justify-between bg-ink px-6 py-4 text-xs font-medium uppercase tracking-[0.16em] text-paper transition-opacity hover:opacity-90"><span>Order via Telegram</span><span>{priceText}</span></button>
              <p className="text-xs leading-relaxed text-ash">Opens Telegram with your order written out for @{TELEGRAM_HANDLE.replace(/^@/, "")}. Press Send there to place it. We&apos;ll confirm payment and delivery in the chat.</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
