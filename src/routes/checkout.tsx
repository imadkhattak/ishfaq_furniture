import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { LockKeyhole } from "lucide-react";
import { StoreShell } from "@/components/store/store-shell";
import { Button } from "@/components/ui/button";
import { useStore } from "@/components/store/store-provider";
import { storeQuery, pageHead } from "@/lib/store-query";
import { cartSubtotal, money } from "@/lib/store";
export const Route = createFileRoute("/checkout")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () => pageHead("Checkout", "Review checkout availability and your selected furniture."),
  component: Checkout,
});
function Checkout() {
  const { data } = useSuspenseQuery(storeQuery);
  const store = useStore();
  return (
    <StoreShell>
      <div className="page-width section-space">
        <p className="eyebrow text-muted-foreground">Your next chapter starts at home</p>
        <h1 className="page-title mt-3">Almost home.</h1>
        <div className="mt-12 max-w-xl border-y border-border py-10">
          <LockKeyhole size={28} strokeWidth={1} />
          <h2 className="mt-5 text-3xl">We’re preparing our checkout.</h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            Payments, delivery zones and taxes have not been enabled. Your bag is saved, but no
            order has been placed and no payment will be taken.
          </p>
          {store.cart.length > 0 && (
            <p className="mt-6 text-sm">
              Your selected furniture: {money(cartSubtotal(store.cart, data.products))}
            </p>
          )}
          <div className="mt-7 flex gap-3">
            <Button variant="editorial" asChild>
              <Link to="/cart">Back to your bag</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/contact">Ask a question</Link>
            </Button>
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
