export const BRAND = process.env.NEXT_PUBLIC_BRAND_NAME || "écru";
export const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || "USD";
export const SOCIALS = [
  { label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM || "https://instagram.com" },
  { label: "TikTok", href: process.env.NEXT_PUBLIC_TIKTOK || "https://tiktok.com" },
  { label: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK || "https://facebook.com" },
];
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@example.com";
export const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];
export const PRESET_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

export function formatPrice(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: CURRENCY, maximumFractionDigits: 2 }).format(n);
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
