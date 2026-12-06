import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, Truck, ShieldCheck, Armchair, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StoreShell } from "@/components/store/store-shell";
import { ProductCard } from "@/components/store/product-card";
import { storeQuery, pageHead } from "@/lib/store-query";
import hero from "@/assets/living-room.asset.json";
import detail from "@/assets/armchair.asset.json";
import sofa from "@/assets/sofa.asset.json";
import sofabed from "@/assets/sofabed.asset.json";
import bed from "@/assets/bed.asset.json";
import storage from "@/assets/storage.asset.json";
import dining from "@/assets/dining.asset.json";
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () =>
    pageHead(
      "Considered furniture. Beautiful living.",
      "Discover thoughtfully designed sofas, beds, dining and storage furniture at LUXE LIVING.",
    ),
  component: Home,
});
const categoryImages = [
  { slug: "sofas", name: "Sofas", image: sofa.url },
  { slug: "sofa-beds", name: "Sofa Beds", image: sofabed.url },
  { slug: "bedroom", name: "Bedroom", image: bed.url },
  { slug: "dining", name: "Dining Room", image: dining.url },
  { slug: "storage", name: "Storage", image: storage.url },
];
function Home() {
  const { data } = useSuspenseQuery(storeQuery);
  return (
    <StoreShell>
      <section className="hero-scene">
        <img
          src={hero.url}
          alt="A sunlit living room with a sculptural ivory sofa and walnut coffee table"
          fetchPriority="high"
        />
        <div className="hero-copy page-width">
          <div className="eyebrow">Considered design. Everyday luxury.</div>
          <h1>{data.settings["hero_title"] ?? "Create a Home That Feels Like You."}</h1>
          <p>
            Discover timeless furniture, crafted with care.
            <br />
            For spaces that tell your story, and moments that matter.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="hero" size="lg" asChild>
              <Link to="/collections">
                Shop collection <ArrowUpRight />
              </Link>
            </Button>
            <Button variant="heroOutline" size="lg" asChild>
              <Link to="/shop">
                Explore furniture <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
        <div className="hero-bottom page-width">
          <span>THE CONSIDERED LIVING COLLECTION</span>
          <span>01 — 01</span>
        </div>
      </section>
      <div className="benefits-strip page-width">
        {[
          { icon: Truck, text: "Thoughtful delivery" },
          { icon: Armchair, text: "Considered craftsmanship" },
          { icon: ShieldCheck, text: "Quality without compromise" },
          { icon: Headphones, text: "Here to help you" },
        ].map(({ icon: Icon, text }) => (
          <div className="benefit" key={text}>
            <Icon />
            <span>{text}</span>
          </div>
        ))}
      </div>
      <section className="section-space page-width">
        <div className="section-heading">
          <div>
            <p className="eyebrow text-muted-foreground">Find your perfect piece</p>
            <h2>A place for everything.</h2>
          </div>
          <Link className="text-link" to="/shop">
            Shop all furniture <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="category-grid">
          {categoryImages.map((c) => (
            <Link key={c.slug} to="/shop/$category" params={{ category: c.slug }}>
              <div className="category-image">
                <img src={c.image} alt={c.name} loading="lazy" />
              </div>
              <div className="category-label">
                <span>{c.name}</span>
                <ArrowUpRight size={15} />
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="section-space page-width border-t border-border">
        <div className="section-heading">
          <div>
            <p className="eyebrow text-muted-foreground">Beautifully made. Endlessly loved.</p>
            <h2>The pieces you’ll come home to.</h2>
          </div>
          <Link className="text-link" to="/shop">
            View all pieces <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="product-grid">
          {data.products
            .filter((p) => p.featured)
            .slice(0, 4)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
        <p className="mt-7 text-[10px] text-muted-foreground">
          Preview collection · sample products and prices
        </p>
      </section>
      <section className="editorial-band">
        <img
          src={detail.url}
          alt="Sculptural bouclé armchair and walnut coffee table in a calm interior"
          loading="lazy"
        />
        <div className="editorial-copy">
          <p className="eyebrow text-muted-foreground">More than furniture</p>
          <h2>
            A slower pace.
            <br />A softer space.
          </h2>
          <p>
            Natural textures, thoughtful details and a little room to breathe. Discover pieces that
            bring a quiet sense of comfort to your everyday.
          </p>
          <Button variant="editorial" size="lg" asChild>
            <Link to="/collections">
              Discover the collection <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </section>
      <section className="section-space page-width">
        <div className="section-heading">
          <div>
            <p className="eyebrow text-muted-foreground">Gather. Unwind. Make memories.</p>
            <h2>Made for the way you live.</h2>
          </div>
          <Link to="/about" className="text-link">
            Our story <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { name: "Living, beautifully", slug: "sofas", image: hero.url },
            { name: "Your everyday retreat", slug: "bedroom", image: bed.url },
            { name: "Together at the table", slug: "dining", image: dining.url },
          ].map((c) => (
            <Link key={c.slug} to="/shop/$category" params={{ category: c.slug }}>
              <img
                className="aspect-[4/3] w-full object-cover"
                src={c.image}
                alt={c.name}
                loading="lazy"
              />
              <div className="mt-4 flex justify-between">
                <h3 className="text-2xl">{c.name}</h3>
                <ArrowUpRight size={17} />
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="bg-secondary py-16 text-center">
        <div className="page-width">
          <p className="eyebrow text-muted-foreground">Let’s make it feel like home</p>
          <h2 className="mt-4 text-4xl">A little inspiration goes a long way.</h2>
          <p className="mx-auto mt-4 max-w-md text-xs leading-6 text-muted-foreground">
            Have a question about finding the right piece? We’d love to hear from you.
          </p>
          <Button variant="editorial" className="mt-6" asChild>
            <Link to="/contact">
              Get in touch <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </StoreShell>
  );
}
