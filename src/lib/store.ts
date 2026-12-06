import type { Database } from "@/integrations/supabase/types";
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type SavedItem = { productId: string; quantity: number; variant: string };
export function whatsappOrderUrl(product: Product, quantity: number, variant: string) {
  const message = [
    "Hello, I'd like to order this LUXE LIVING product:",
    `Product: ${product.name}`,
    `SKU: ${product.sku}`,
    `Finish: ${variant}`,
    `Quantity: ${quantity}`,
    `Unit price: ${money(product.price)}`,
    "Please confirm availability, delivery charges and payment details.",
  ].join("\n");
  return `https://wa.me/923138681281?text=${encodeURIComponent(message)}`;
}
export const money = (value: number | string) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(Number(value));
export const categories = [
  { slug: "sofas", name: "Sofas" },
  { slug: "sofa-beds", name: "Sofa Beds" },
  { slug: "bedroom", name: "Bedroom" },
  { slug: "storage", name: "Storage" },
  { slug: "dining", name: "Dining Room" },
  { slug: "living-room", name: "Living Room" },
  { slug: "office", name: "Home Office" },
  { slug: "outdoor", name: "Outdoor" },
];
export function cartSubtotal(items: SavedItem[], products: Product[]) {
  return items.reduce(
    (sum, item) =>
      sum + Number(products.find((p) => p.id === item.productId)?.price ?? 0) * item.quantity,
    0,
  );
}
export function filterProducts(
  products: Product[],
  query: string,
  category: string,
  sort: string,
  maximum: number,
) {
  const q = query.trim().toLowerCase();
  const found = products.filter(
    (p) =>
      (!category || p.category_slug === category) &&
      Number(p.price) <= maximum &&
      `${p.name} ${p.sku} ${p.description} ${p.category_slug}`.toLowerCase().includes(q),
  );
  return found.sort((a, b) =>
    sort === "price-low"
      ? Number(a.price) - Number(b.price)
      : sort === "price-high"
        ? Number(b.price) - Number(a.price)
        : b.created_at.localeCompare(a.created_at),
  );
}
