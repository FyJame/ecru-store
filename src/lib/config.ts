export const BRAND = process.env.NEXT_PUBLIC_BRAND_NAME || "L clothes";
export const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || "USD";
export const TELEGRAM_HANDLE = process.env.NEXT_PUBLIC_TELEGRAM_HANDLE || "chensokheng";
export const SOCIALS = [{ label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM || "https://instagram.com" }];
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@example.com";
export const SIZE_ORDER = ["44", "46", "48", "50", "52", "XS", "S", "M", "L", "XL", "XXL"];
export const PRESET_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "44", "46", "48", "50", "52"];
export function formatPrice(n: number) {
  if (!n || n <= 0) return "Price TBD";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: CURRENCY, maximumFractionDigits: 2 }).format(n);
}
export function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
