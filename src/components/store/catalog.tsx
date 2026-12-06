import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { StoreShell } from "./store-shell";
import { ProductCard } from "./product-card";
import { storeQuery } from "@/lib/store-query";
import { categories, filterProducts } from "@/lib/store";
import { Button } from "@/components/ui/button";
export function Catalog({
  initialCategory = "",
  title = "Furniture, thoughtfully chosen.",
  offers = false,
  search = false,
}: {
  initialCategory?: string;
  title?: string;
  offers?: boolean;
  search?: boolean;
}) {
  const { data } = useSuspenseQuery(storeQuery);
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [maximum, setMaximum] = useState(3000);
  const [visible, setVisible] = useState(12);
  const found = filterProducts(
    offers ? data.products.filter((p) => p.original_price) : data.products,
    query,
    category,
    sort,
    maximum,
  );
  return (
    <StoreShell>
      <div className="page-width section-space">
        <p className="eyebrow text-muted-foreground">The LUXE LIVING collection</p>
        <h1 className="page-title mt-3">{title}</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Timeless pieces for the spaces you love.
        </p>
        <div className="mt-9 mb-8 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
          <label className="flex w-full items-center gap-2 sm:w-72">
            <Search size={16} />
            <input
              className="w-full bg-transparent text-sm outline-none"
              aria-label="Search products"
              placeholder={search ? "Search by name, material or SKU…" : "Find your perfect piece…"}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(12);
              }}
              autoFocus={search}
            />
          </label>
          <span className="text-xs text-muted-foreground">{found.length} pieces</span>
          <select
            className="bg-transparent text-xs outline-none"
            aria-label="Sort products"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </div>
        <div className="catalog-layout">
          <aside>
            <p className="mb-4 text-xs font-medium">Categories</p>
            <div className="flex flex-wrap gap-2 md:flex-col">
              <Button
                variant={category ? "ghost" : "secondary"}
                className="justify-start"
                onClick={() => setCategory("")}
              >
                All furniture
              </Button>
              {categories.map((c) => (
                <Button
                  key={c.slug}
                  variant={category === c.slug ? "secondary" : "ghost"}
                  className="justify-start"
                  onClick={() => setCategory(c.slug)}
                >
                  {c.name}
                </Button>
              ))}
            </div>
            <label className="mt-8 block text-xs">
              Maximum price: £{maximum}
              <input
                type="range"
                min="500"
                max="3000"
                step="100"
                value={maximum}
                onChange={(e) => setMaximum(Number(e.target.value))}
                className="mt-4 w-full accent-primary"
                aria-label="Maximum price"
              />
            </label>
            <Button
              variant="link"
              className="mt-4 px-0"
              onClick={() => {
                setCategory("");
                setMaximum(3000);
                setQuery("");
              }}
            >
              Clear filters
            </Button>
          </aside>
          <div>
            {found.length ? (
              <>
                <div className="product-grid md:grid-cols-3">
                  {found.slice(0, visible).map((p) => (
                    <ProductCard product={p} key={p.id} />
                  ))}
                </div>
                {visible < found.length && (
                  <div className="mt-10 text-center">
                    <Button variant="outline" onClick={() => setVisible(visible + 12)}>
                      Load more pieces
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-20 text-center">
                <h2 className="text-3xl">No pieces found.</h2>
                <p className="mt-3 text-sm text-muted-foreground">
                  Try a different search or category.
                </p>
              </div>
            )}
            <p className="mt-10 text-[10px] text-muted-foreground">
              Preview inventory · sample products and prices · payments not yet enabled
            </p>
          </div>
        </div>
      </div>
    </StoreShell>
  );
}
