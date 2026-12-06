import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { SavedItem } from "@/lib/store";
type StoreState = {
  user: User | null;
  ready: boolean;
  cart: SavedItem[];
  wishlist: string[];
  addCart: (id: string, quantity?: number, variant?: string) => Promise<void>;
  setQuantity: (id: string, variant: string, quantity: number) => Promise<void>;
  toggleWishlist: (id: string) => Promise<void>;
  signOut: () => Promise<void>;
};
const StoreContext = createContext<StoreState | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<SavedItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const router = useRouter();
  const qc = useQueryClient();
  useEffect(() => {
    let active = true;
    const hydrate = async (next: User | null) => {
      if (!active) return;
      setUser(next);
      if (next) {
        const { data, error } = await supabase
          .from("saved_items")
          .select("*")
          .eq("user_id", next.id)
          .order("created_at")
          .limit(200);
        if (!active) return;
        if (error) {
          toast.error("Your saved items could not load.");
        } else {
          setCart(
            (data ?? [])
              .filter((i) => i.kind === "cart")
              .map((i) => ({ productId: i.product_id, quantity: i.quantity, variant: i.variant })),
          );
          setWishlist((data ?? []).filter((i) => i.kind === "wishlist").map((i) => i.product_id));
        }
      } else {
        try {
          setCart(JSON.parse(sessionStorage.getItem("luxe-cart") ?? "[]"));
          setWishlist(JSON.parse(sessionStorage.getItem("luxe-wishlist") ?? "[]"));
        } catch {
          setCart([]);
          setWishlist([]);
        }
      }
      setReady(true);
    };
    void supabase.auth.getUser().then(({ data }) => hydrate(data.user));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      setTimeout(() => {
        void hydrate(session?.user ?? null);
        void router.invalidate();
        if (event !== "SIGNED_OUT") void qc.invalidateQueries();
      }, 0);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router, qc]);
  const saveCart = async (next: SavedItem[], item: SavedItem) => {
    if (user) {
      if (item.quantity === 0) {
        const { error } = await supabase
          .from("saved_items")
          .delete()
          .eq("user_id", user.id)
          .eq("kind", "cart")
          .eq("product_id", item.productId)
          .eq("variant", item.variant);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("saved_items")
          .upsert(
            {
              user_id: user.id,
              product_id: item.productId,
              kind: "cart",
              quantity: item.quantity,
              variant: item.variant,
            },
            { onConflict: "user_id,product_id,kind,variant" },
          );
        if (error) throw error;
      }
    } else sessionStorage.setItem("luxe-cart", JSON.stringify(next));
    setCart(next);
  };
  const addCart = async (id: string, quantity = 1, variant = "Natural") => {
    const previous = cart.find((i) => i.productId === id && i.variant === variant);
    const item = {
      productId: id,
      variant,
      quantity: Math.min(99, (previous?.quantity ?? 0) + quantity),
    };
    try {
      await saveCart(
        [...cart.filter((i) => !(i.productId === id && i.variant === variant)), item],
        item,
      );
      toast.success("Added to your bag");
    } catch {
      toast.error("Your bag could not be updated.");
    }
  };
  const setQuantity = async (id: string, variant: string, quantity: number) => {
    const item = { productId: id, variant, quantity: Math.max(0, Math.min(99, quantity)) };
    const next = cart.filter((i) => !(i.productId === id && i.variant === variant));
    if (item.quantity) next.push(item);
    try {
      await saveCart(next, item);
    } catch {
      toast.error("Your bag could not be updated.");
    }
  };
  const toggleWishlist = async (id: string) => {
    const exists = wishlist.includes(id);
    const next = exists ? wishlist.filter((i) => i !== id) : [...wishlist, id];
    try {
      if (user) {
        if (exists) {
          const { error } = await supabase
            .from("saved_items")
            .delete()
            .eq("user_id", user.id)
            .eq("kind", "wishlist")
            .eq("product_id", id);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from("saved_items")
            .upsert(
              {
                user_id: user.id,
                product_id: id,
                kind: "wishlist",
                variant: "Natural",
                quantity: 1,
              },
              { onConflict: "user_id,product_id,kind,variant" },
            );
          if (error) throw error;
        }
      } else sessionStorage.setItem("luxe-wishlist", JSON.stringify(next));
      setWishlist(next);
      toast.success(exists ? "Removed from wishlist" : "Saved to your wishlist");
    } catch {
      toast.error("Your wishlist could not be updated.");
    }
  };
  const signOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    setUser(null);
    setCart([]);
    setWishlist([]);
    await router.navigate({ to: "/auth", replace: true });
  };
  return (
    <StoreContext.Provider
      value={{ user, ready, cart, wishlist, addCart, setQuantity, toggleWishlist, signOut }}
    >
      {children}
    </StoreContext.Provider>
  );
}
export function useStore() {
  const state = useContext(StoreContext);
  if (!state) throw new Error("Store provider missing");
  return state;
}
