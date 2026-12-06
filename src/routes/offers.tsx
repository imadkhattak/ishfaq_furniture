import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/store/catalog";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/offers")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () => pageHead("Furniture offers", "Discover selected furniture at considered prices."),
  component: () => <Catalog title="Beautiful pieces. Considered prices." offers />,
});
