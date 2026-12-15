import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminNav, SignOutButton } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-bone px-5 text-center">
        <h1 className="font-display text-4xl">Not authorized</h1>
        <p className="mt-3 max-w-sm text-sm text-ash">{user.email} is signed in but is not an administrator. Add this user to the admins table in Supabase, then sign in again.</p>
        <SignOutButton className="btn mt-6" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bone md:flex">
      <AdminNav email={user.email ?? ""} />
      <div className="min-w-0 flex-1 p-5 md:p-10">{children}</div>
    </div>
  );
}
