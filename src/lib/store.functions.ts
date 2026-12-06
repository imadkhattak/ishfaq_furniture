import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
export const getStore = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("The store is temporarily unavailable.");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const [products, settings] = await Promise.all([
    client
      .from("products")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .limit(100),
    client.from("site_settings").select("key,value").order("key").limit(30),
  ]);
  if (products.error || settings.error)
    throw new Error("The store could not load. Please try again.");
  return {
    products: products.data,
    settings: Object.fromEntries(settings.data.map((s) => [s.key, s.value])),
  };
});
