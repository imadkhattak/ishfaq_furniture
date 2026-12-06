import { describe, it, expect } from "vitest";
import { cartSubtotal, filterProducts, whatsappOrderUrl, type Product } from "@/lib/store";
const product = (id: string, name: string, price: number, category_slug: string): Product => ({
  id,
  name,
  price,
  category_slug,
  slug: id,
  sku: `SKU-${id}`,
  description: "Natural linen",
  image_url: "/image",
  material: "Linen",
  dimensions: "220 cm",
  stock: 10,
  published: true,
  featured: false,
  is_demo: true,
  original_price: null,
  created_at: "2026-12-06",
});
const products = [
  product("a", "Aurora sofa", 1299, "sofas"),
  product("b", "Elara bed", 899, "bedroom"),
];
describe("Furniture rules", () => {
  it("routes WhatsApp orders to the merchant's 03138681281 number", () => {
    const url = new URL(whatsappOrderUrl(product("a", "Aurora sofa", 1299, "sofas"), 1, "Natural"));
    expect(url.origin + url.pathname).toBe("https://wa.me/923138681281");
  });
  it("includes the selected product, quantity and finish in WhatsApp orders", () => {
    const url = new URL(whatsappOrderUrl(product("a", "Aurora sofa", 1299, "sofas"), 3, "Walnut"));
    const text = url.searchParams.get("text");
    expect(text).toContain("Product: Aurora sofa");
    expect(text).toContain("SKU: SKU-a");
    expect(text).toContain("Quantity: 3");
    expect(text).toContain("Finish: Walnut");
  });
  it("calculates individual prices multiplied by quantity in the subtotal", () => {
    expect(
      cartSubtotal(
        [
          { productId: "a", quantity: 2, variant: "Natural" },
          { productId: "b", quantity: 1, variant: "Ivory" },
        ],
        products,
      ),
    ).toBe(3497);
  });
  it("category filter excludes furniture outside the selected category", () => {
    expect(filterProducts(products, "", "sofas", "newest", 3000).map((p) => p.id)).toEqual(["a"]);
  });
  it("price low to high sorts actual numeric prices", () => {
    expect(filterProducts(products, "", "", "price-low", 3000).map((p) => p.price)).toEqual([
      899, 1299,
    ]);
  });
  it("search finds SKU as requested", () => {
    expect(filterProducts(products, "SKU-b", "", "newest", 3000).map((p) => p.id)).toEqual(["b"]);
  });
  it("maximum price excludes products above it", () => {
    expect(filterProducts(products, "", "", "newest", 1000).map((p) => p.id)).toEqual(["b"]);
  });
});
