import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, UserRound, Heart, ShoppingBag, Menu, ArrowRight, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { storeQuery } from "@/lib/store-query";
import { useStore } from "./store-provider";
import { categories } from "@/lib/store";
export function StoreShell({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(storeQuery);
  const store = useStore();
  const [menu, setMenu] = useState(false);
  return (
    <>
      <div className="announcement">
        {data.settings["announcement"] ?? "Thoughtfully designed. Beautifully lived in."}
        <ArrowRight size={11} />
      </div>
      <header className="main-header">
        <div className="header-main page-width">
          <div className="header-note">Timeless furniture. Considered living.</div>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open navigation"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </Button>
          <Link to="/" aria-label="LUXE LIVING home">
            <div className="brand-wordmark">{data.settings["store_name"] ?? "LUXE LIVING"}</div>
            <div className="brand-subtitle">THE ART OF FEELING AT HOME</div>
          </Link>
          <div className="flex items-center gap-1 md:gap-3">
            <Button variant="ghost" size="icon" asChild>
              <Link to="/search" aria-label="Search furniture">
                <Search strokeWidth={1.3} />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild className="hidden sm:inline-flex">
              <Link
                to={store.user ? "/account" : "/auth"}
                aria-label={store.user ? "My account" : "Sign in"}
              >
                <UserRound strokeWidth={1.3} />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild className="hidden sm:inline-flex">
              <Link to="/wishlist" aria-label={`Wishlist, ${store.wishlist.length} items`}>
                <Heart strokeWidth={1.3} />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <Link
                to="/cart"
                aria-label={`Shopping bag, ${store.cart.reduce((n, i) => n + i.quantity, 0)} items`}
              >
                <ShoppingBag strokeWidth={1.3} />
                {store.cart.length > 0 && (
                  <span className="text-[10px]">
                    {store.cart.reduce((n, i) => n + i.quantity, 0)}
                  </span>
                )}
              </Link>
            </Button>
          </div>
        </div>
        <nav className="nav-row">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop all</Link>
          {categories.slice(0, 5).map((c) => (
            <Link key={c.slug} to="/shop/$category" params={{ category: c.slug }}>
              {c.name}
            </Link>
          ))}
          <Link to="/collections">Collections</Link>
          <Link to="/offers" className="text-brand">
            Offers
          </Link>
          <Link to="/contact">Contact</Link>
        </nav>
        {menu && (
          <nav
            className="grid grid-cols-2 gap-4 border-t border-border p-6 text-sm md:hidden"
            onClick={() => setMenu(false)}
          >
            <Link to="/shop">Shop all</Link>
            {categories.map((c) => (
              <Link key={c.slug} to="/shop/$category" params={{ category: c.slug }}>
                {c.name}
              </Link>
            ))}
            <Link to="/wishlist">Wishlist</Link>
            <Link to={store.user ? "/account" : "/auth"}>My account</Link>
            <Link to="/contact">Contact</Link>
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="footer">
        <div className="page-width">
          <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
            <div>
              <div className="brand-wordmark">{data.settings["store_name"] ?? "LUXE LIVING"}</div>
              <p className="mt-5 max-w-xs text-xs leading-7 opacity-70">
                Furniture for the moments that make a home.
                <br />
                Thoughtful design. Timeless character.
              </p>
            </div>
            <div>
              <p className="footer-title">Explore</p>
              <div className="flex flex-col gap-3">
                <Link to="/shop">All furniture</Link>
                <Link to="/collections">Our collections</Link>
                <Link to="/about">Our story</Link>
                <Link to="/offers">Offers</Link>
              </div>
            </div>
            <div>
              <p className="footer-title">Here to help</p>
              <div className="flex flex-col gap-3">
                <Link to="/contact">Contact us</Link>
                <Link to="/faq">FAQs</Link>
                <Link to="/shipping">Delivery information</Link>
                <Link to="/returns">Returns & refunds</Link>
              </div>
            </div>
            <div>
              <p className="footer-title">Your LUXE LIVING</p>
              <div className="flex flex-col gap-3">
                <Link to="/account">My account</Link>
                <Link to="/wishlist">My wishlist</Link>
                <Link to="/track-order">Track an order</Link>
                <Link to="/admin">Store administration</Link>
              </div>
            </div>
          </div>
          <div className="mt-14 flex flex-wrap justify-between gap-4 border-t border-primary-foreground/20 pt-5 text-[10px] opacity-60">
            <span>© 2026 LUXE LIVING. All rights reserved.</span>
            <div className="flex gap-5">
              <Link to="/privacy">Privacy policy</Link>
              <Link to="/terms">Terms & conditions</Link>
            </div>
            <span>Designed for living, made to last.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
