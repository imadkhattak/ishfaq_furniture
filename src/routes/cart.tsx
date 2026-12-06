import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ShoppingBag, Minus, Plus, Trash2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StoreShell } from "@/components/store/store-shell";
import { useStore } from "@/components/store/store-provider";
import { cartSubtotal, money } from "@/lib/store";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/cart")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () => pageHead("Your shopping bag", "Review your selected LUXE LIVING furniture."),
  component: Cart,
});
function Cart() {
  const { data } = useSuspenseQuery(storeQuery);
  const store = useStore();
  const total = cartSubtotal(store.cart, data.products);
  return (
    <StoreShell>
      <div className="page-width section-space">
        <p className="eyebrow text-muted-foreground">A home in the making</p>
        <h1 className="page-title mt-3">Your shopping bag.</h1>
        {!store.cart.length ? (
          <div className="py-20 text-center">
            <ShoppingBag className="mx-auto mb-5 text-muted-foreground" size={35} strokeWidth={1} />
            <h2 className="text-3xl">Room for something beautiful.</h2>
            <Button variant="editorial" className="mt-6" asChild>
              <Link to="/shop">
                Explore furniture <ArrowRight />
              </Link>
            </Button>
          </div>
        ) : (
          <div className="mt-10 grid gap-12 lg:grid-cols-[2fr_1fr]">
            <div>
              {store.cart.map((item) => {
                const p = data.products.find((p) => p.id === item.productId);
                if (!p) return null;
                return (
                  <div
                    key={`${p.id}-${item.variant}`}
                    className="flex gap-5 border-b border-border py-6"
                  >
                    <Link to="/product/$slug" params={{ slug: p.slug }}>
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="h-28 w-28 object-cover sm:h-36 sm:w-36"
                      />
                    </Link>
                    <div className="flex-1">
                      <h2 className="text-2xl">{p.name}</h2>
                      <p className="mt-2 text-xs text-muted-foreground">{item.variant}</p>
                      <p className="mt-3 text-sm">{money(p.price)}</p>
                      <div className="mt-4 flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          aria-label={`Decrease ${p.name}`}
                          onClick={() =>
                            void store.setQuantity(p.id, item.variant, item.quantity - 1)
                          }
                        >
                          <Minus />
                        </Button>
                        <span className="w-6 text-center text-xs">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          disabled={item.quantity >= p.stock}
                          aria-label={`Increase ${p.name}`}
                          onClick={() =>
                            void store.setQuantity(p.id, item.variant, item.quantity + 1)
                          }
                        >
                          <Plus />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove ${p.name}`}
                          onClick={() => void store.setQuantity(p.id, item.variant, 0)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                    <span className="text-sm">{money(Number(p.price) * item.quantity)}</span>
                  </div>
                );
              })}
            </div>
            <aside className="bg-secondary p-7 self-start">
              <h2 className="text-3xl">Order summary</h2>
              <div className="mt-6 flex justify-between text-sm">
                <span>Subtotal</span>
                <span>{money(total)}</span>
              </div>
              <div className="mt-4 flex justify-between text-xs text-muted-foreground">
                <span>Delivery & tax</span>
                <span>Not configured</span>
              </div>
              <div className="mt-6 flex justify-between border-t border-border pt-5">
                <span>Estimated total</span>
                <span>{money(total)}</span>
              </div>
              <Button variant="editorial" className="mt-7 w-full" asChild>
                <Link to="/checkout">
                  Continue to checkout <ArrowRight />
                </Link>
              </Button>
              <p className="mt-4 text-[11px] leading-6 text-muted-foreground">
                Sample inventory. No payment will be taken while the store is being prepared.
              </p>
            </aside>
          </div>
        )}
      </div>
    </StoreShell>
  );
}
