import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Heart, Minus, Plus, ArrowRight, Truck, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StoreShell } from "@/components/store/store-shell";
import { ProductCard } from "@/components/store/product-card";
import { useStore } from "@/components/store/store-provider";
import { money, whatsappOrderUrl } from "@/lib/store";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/product/$slug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(storeQuery);
    return data.products.find((p) => p.slug === params.slug) ?? null;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.name ?? "Furniture unavailable",
      loaderData?.description ?? "Find beautifully considered furniture.",
    ),
  component: Product,
});
function Product() {
  const { data } = useSuspenseQuery(storeQuery);
  const { slug } = Route.useParams();
  const product = data.products.find((p) => p.slug === slug);
  const store = useStore();
  const [quantity, setQuantity] = useState(1);
  const [variant, setVariant] = useState("Natural");
  const [zoom, setZoom] = useState(false);
  if (!product)
    return (
      <StoreShell>
        <div className="page-width section-space">
          <h1 className="page-title">This piece is unavailable.</h1>
          <Link to="/shop" className="text-link mt-6">
            Explore all furniture <ArrowRight size={14} />
          </Link>
        </div>
      </StoreShell>
    );
  return (
    <StoreShell>
      <div className="page-width py-10">
        <div className="mb-8 text-xs text-muted-foreground">
          <Link to="/shop">All furniture</Link> / {product.name}
        </div>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <Button
              variant="ghost"
              className="h-auto w-full p-0"
              aria-label="Zoom product image"
              onClick={() => setZoom(!zoom)}
            >
              <img
                className={
                  zoom ? "aspect-square w-full object-cover" : "aspect-square w-full object-contain"
                }
                src={product.image_url}
                alt={product.name}
              />
            </Button>
            <p className="mt-3 text-[10px] text-muted-foreground">
              Sample product photography · click image to enlarge
            </p>
          </div>
          <div className="lg:py-8">
            <p className="eyebrow text-muted-foreground">{product.material}</p>
            <h1 className="page-title mt-4">{product.name}</h1>
            <p className="mt-3 text-[10px] text-muted-foreground">SKU {product.sku}</p>
            <div className="mt-6 flex items-center gap-4">
              <span className="text-2xl">{money(product.price)}</span>
              {product.original_price && (
                <span className="text-muted-foreground line-through">
                  {money(product.original_price)}
                </span>
              )}
            </div>
            <p className="mt-6 text-sm leading-7 text-muted-foreground">{product.description}</p>
            <div className="mt-7 border-t border-border pt-6">
              <p className="text-xs">Finish — {variant}</p>
              <div className="mt-3 flex gap-2">
                {["Natural", "Ivory", "Walnut"].map((v) => (
                  <Button
                    variant={variant === v ? "secondary" : "outline"}
                    size="sm"
                    key={v}
                    onClick={() => setVariant(v)}
                  >
                    {v}
                  </Button>
                ))}
              </div>
              <p className="mt-5 text-xs text-muted-foreground">
                {product.stock > 0
                  ? `${product.stock} in sample inventory`
                  : "Currently unavailable"}
              </p>
              <div className="mt-5 flex gap-3">
                <div className="flex items-center border border-border">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus />
                  </Button>
                  <span className="w-8 text-center text-sm">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  >
                    <Plus />
                  </Button>
                </div>
                <Button
                  variant="editorial"
                  className="h-11 flex-1"
                  disabled={!product.stock}
                  onClick={() => void store.addCart(product.id, quantity, variant)}
                >
                  Add to bag <ArrowRight />
                </Button>
                <Button
                  variant="outline"
                  className="h-11 w-11"
                  aria-label="Save to wishlist"
                  onClick={() => void store.toggleWishlist(product.id)}
                >
                  <Heart
                    className={store.wishlist.includes(product.id) ? "fill-brand text-brand" : ""}
                  />
                </Button>
              </div>
              <Button variant="outline" className="mt-3 h-11 w-full" asChild>
                <a
                  href={whatsappOrderUrl(product, quantity, variant)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle /> Order on WhatsApp <ArrowRight />
                </a>
              </Button>
              <p className="mt-4 text-[11px] text-muted-foreground">
                Preview collection. Payment and delivery rates are not yet configured.
              </p>
            </div>
            <div className="mt-7 flex gap-3 border-y border-border py-5 text-xs">
              <Truck size={19} />
              <span>Delivery details will be confirmed before launch.</span>
            </div>
            <div className="mt-5 space-y-3">
              {[
                {
                  title: "Materials & dimensions",
                  text: `${product.material}. ${product.dimensions}.`,
                },
                {
                  title: "Delivery & returns",
                  text: "Final delivery zones, charges and returns terms will be published before orders are accepted.",
                },
              ].map((d) => (
                <details className="border-b border-border py-3 text-xs" key={d.title}>
                  <summary className="cursor-pointer">{d.title}</summary>
                  <p className="py-4 leading-7 text-muted-foreground">{d.text}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
        <section className="section-space">
          <h2 className="mb-7 text-4xl">A little more to love.</h2>
          <div className="product-grid">
            {data.products
              .filter((p) => p.id !== product.id && p.category_slug === product.category_slug)
              .slice(0, 4)
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </div>
        </section>
      </div>
    </StoreShell>
  );
}
