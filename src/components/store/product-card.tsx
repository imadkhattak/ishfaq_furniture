import { Link } from "@tanstack/react-router";
import { Heart, Plus, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "./store-provider";
import { money, type Product } from "@/lib/store";
export function ProductCard({ product }: { product: Product }) {
  const store = useStore();
  return (
    <article>
      <div className="product-photo">
        <Link to="/product/$slug" params={{ slug: product.slug }}>
          <img src={product.image_url} alt={product.name} loading="lazy" />
        </Link>
        {product.featured && <span className="product-badge">Bestseller</span>}
        <Button
          variant="ghost"
          size="icon"
          className="product-heart"
          aria-label={`Save ${product.name}`}
          onClick={() => void store.toggleWishlist(product.id)}
        >
          <Heart className={store.wishlist.includes(product.id) ? "fill-brand text-brand" : ""} />
        </Button>
      </div>
      <div className="mt-4 flex items-start justify-between gap-2">
        <div>
          <p className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">
            {product.material.split("·")[0]}
          </p>
          <Link to="/product/$slug" params={{ slug: product.slug }}>
            <h3 className="product-name">{product.name}</h3>
          </Link>
          <div className="mt-2 flex gap-2 text-xs">
            <span>{money(product.price)}</span>
            {product.original_price && (
              <span className="text-muted-foreground line-through">
                {money(product.original_price)}
              </span>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Add ${product.name} to bag`}
          onClick={() => void store.addCart(product.id)}
        >
          <Plus strokeWidth={1} />
        </Button>
      </div>
    </article>
  );
}
export function CategoryArrow() {
  return <ArrowUpRight size={15} strokeWidth={1.2} />;
}
