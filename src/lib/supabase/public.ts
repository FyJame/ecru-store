import { createClient } from "@supabase/supabase-js";

// Anonymous, cookie-free client for the public storefront.
// `no-store` guarantees edits made in /admin show up on the next page load.
export function publicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}
