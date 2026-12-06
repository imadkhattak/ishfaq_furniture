import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/store/catalog";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/search")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () =>
    pageHead("Search furniture", "Find your perfect furniture by name, material, category or SKU."),
  component: () => <Catalog title="Find something you love." search />,
});
