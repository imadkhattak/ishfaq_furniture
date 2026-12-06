import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
const productInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(150),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .max(160),
  sku: z.string().trim().min(1).max(80),
  category_slug: z.string().min(1).max(50),
  description: z.string().max(5000),
  price: z.number().min(0).max(1000000),
  image_url: z
    .string()
    .min(1)
    .max(2048)
    .refine((v) => v.startsWith("/__l5e/") || v.startsWith("https://"), "Use a secure image URL"),
  material: z.string().max(200),
  dimensions: z.string().max(200),
  published: z.boolean(),
  featured: z.boolean(),
});
export const getAdminData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: allowed } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!allowed) return { allowed: false as const };
    const db = context.supabase;
    const [
      products,
      messages,
      customers,
      orders,
      stock,
      activity,
      settings,
      productCount,
      customerCount,
      orderCount,
      messageCount,
    ] = await Promise.all([
      db.from("products").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(100),
      db
        .from("profiles")
        .select("id,display_name,created_at")
        .order("created_at", { ascending: false })
        .limit(100),
      db.from("orders").select("*").order("created_at", { ascending: false }).limit(100),
      db
        .from("stock_movements")
        .select("*,products(name)")
        .order("created_at", { ascending: false })
        .limit(100),
      db
        .from("admin_activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      db.from("site_settings").select("key,value").order("key").limit(30),
      db.from("products").select("id", { count: "exact", head: true }),
      db.from("profiles").select("id", { count: "exact", head: true }),
      db.from("orders").select("id", { count: "exact", head: true }),
      db.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
    ]);
    if (
      [
        products,
        messages,
        customers,
        orders,
        stock,
        activity,
        settings,
        productCount,
        customerCount,
        orderCount,
        messageCount,
      ].some((r) => r.error)
    )
      throw new Error("Administration data could not load.");
    return {
      allowed: true as const,
      products: products.data ?? [],
      messages: messages.data ?? [],
      customers: customers.data ?? [],
      orders: orders.data ?? [],
      stock: stock.data ?? [],
      activity: activity.data ?? [],
      settings: Object.fromEntries((settings.data ?? []).map((s) => [s.key, s.value])),
      counts: {
        products: productCount.count ?? 0,
        customers: customerCount.count ?? 0,
        orders: orderCount.count ?? 0,
        messages: messageCount.count ?? 0,
      },
    };
  });
export const saveProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(productInput)
  .handler(async ({ context, data }) => {
    const { data: allowed } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!allowed) throw new Error("Forbidden");
    const { id, ...values } = data;
    const result = id
      ? await context.supabase.from("products").update(values).eq("id", id)
      : await context.supabase.from("products").insert({ ...values, is_demo: false, stock: 0 });
    if (result.error)
      throw new Error("Product could not be saved. Check that the SKU and URL slug are unique.");
    await context.supabase
      .from("admin_activity_logs")
      .insert({
        user_id: context.userId,
        action: `${id ? "Updated" : "Created"} product: ${values.name}`,
      });
    return { ok: true };
  });
export const archiveProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    const { data: allowed } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!allowed) throw new Error("Forbidden");
    const { error } = await context.supabase
      .from("products")
      .update({ published: false })
      .eq("id", data.id);
    if (error) throw new Error("Product could not be archived.");
    await context.supabase
      .from("admin_activity_logs")
      .insert({ user_id: context.userId, action: `Archived product ${data.id}` });
    return { ok: true };
  });
export const updateMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({ id: z.string().uuid(), status: z.enum(["new", "open", "resolved", "archived"]) }),
  )
  .handler(async ({ context, data }) => {
    const { data: allowed } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!allowed) throw new Error("Forbidden");
    const { error } = await context.supabase
      .from("contact_messages")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error("Message could not be updated.");
    return { ok: true };
  });
export const changeStock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      change: z
        .number()
        .int()
        .min(-10000)
        .max(10000)
        .refine((n) => n !== 0),
      reason: z.string().trim().min(1).max(500),
    }),
  )
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.rpc("adjust_stock", {
      _product_id: data.id,
      _change: data.change,
      _reason: data.reason,
    });
    if (error)
      throw new Error("Stock could not be adjusted. Check permission and available inventory.");
    return { ok: true };
  });
export const saveSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      store_name: z.string().trim().min(1).max(80),
      announcement: z.string().max(200),
      hero_title: z.string().trim().min(1).max(150),
    }),
  )
  .handler(async ({ context, data }) => {
    const { data: allowed } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!allowed) throw new Error("Forbidden");
    const { error } = await context.supabase
      .from("site_settings")
      .upsert(Object.entries(data).map(([key, value]) => ({ key, value })));
    if (error) throw new Error("Settings could not be saved.");
    await context.supabase
      .from("admin_activity_logs")
      .insert({ user_id: context.userId, action: "Updated website settings" });
    return { ok: true };
  });
