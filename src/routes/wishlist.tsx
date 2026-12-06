import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StoreShell } from "@/components/store/store-shell";
import { ProductCard } from "@/components/store/product-card";
import { useStore } from "@/components/store/store-provider";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/wishlist")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () => pageHead("Your wishlist", "Keep the LUXE LIVING pieces you love close."),
  component: Wishlist,
});
function Wishlist() {
  const { data } = useSuspenseQuery(storeQuery);
  const store = useStore();
  const products = data.products.filter((p) => store.wishlist.includes(p.id));
  return (
    <StoreShell>
      <div className="page-width section-space">
        <p className="eyebrow text-muted-foreground">Keep a little inspiration</p>
        <h1 className="page-title mt-3">Your wishlist.</h1>
        {products.length ? (
          <div className="product-grid mt-10">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <Heart size={35} className="mx-auto text-muted-foreground" strokeWidth={1} />
            <h2 className="mt-5 text-3xl">Save the pieces you love.</h2>
            <Button variant="editorial" className="mt-6" asChild>
              <Link to="/shop">Discover furniture</Link>
            </Button>
          </div>
        )}
      </div>
    </StoreShell>
  );
}
