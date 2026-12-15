import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
      <h1 className="font-display text-6xl">Page not found</h1>
      <p className="mt-4 text-ash">That page has moved or no longer exists.</p>
      <Link href="/shop" className="btn mt-8">Go to the shop</Link>
    </div>
  );
}
