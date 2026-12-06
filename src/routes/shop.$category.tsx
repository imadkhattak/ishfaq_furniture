import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/store/catalog";
import { categories } from "@/lib/store";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/shop/$category")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: ({ params }) =>
    pageHead(
      categories.find((c) => c.slug === params.category)?.name ?? "Furniture collection",
      "Explore beautifully crafted furniture for your home.",
    ),
  component: Category,
});
function Category() {
  const { category } = Route.useParams();
  return (
    <Catalog
      initialCategory={category}
      title={categories.find((c) => c.slug === category)?.name ?? "Furniture collection"}
    />
  );
}
