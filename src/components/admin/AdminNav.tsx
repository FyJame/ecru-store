"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import { BRAND } from "@/lib/config";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/collections", label: "Collections" },
  { href: "/admin/orders", label: "Orders" },
];

export function SignOutButton({ className = "" }: { className?: string }) {
  const router = useRouter();
  return (
    <button
      className={className}
      onClick={async () => {
        await createClient().auth.signOut();
        router.push("/admin/login");
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}

export function AdminNav({ email }: { email: string }) {
  const path = usePathname();
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  return (
    <aside className="border-b border-mist bg-paper md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-5 py-4 md:block md:px-6 md:py-8">
        <p className="font-display text-3xl">{BRAND}</p>
        <p className="hidden text-xs text-ash md:mt-1 md:block">Admin dashboard</p>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:px-3 md:pb-0" aria-label="Admin">
        {links.map((l) => (
          <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined} className={`whitespace-nowrap px-3 py-2.5 text-sm transition-colors ${active(l.href) ? "bg-ink text-paper" : "hover:bg-bone"}`}>
            {l.label}
          </Link>
        ))}
        <a href="/" target="_blank" rel="noopener noreferrer" className="whitespace-nowrap px-3 py-2.5 text-sm text-ash hover:bg-bone hover:text-ink">View store</a>
      </nav>
      <div className="hidden border-t border-mist p-6 text-xs md:absolute md:bottom-0 md:block md:w-full">
        <p className="truncate text-ash">{email}</p>
        <SignOutButton className="mt-2 link-u" />
      </div>
    </aside>
  );
}
