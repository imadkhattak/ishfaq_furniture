import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/store/catalog";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/collections")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () =>
    pageHead(
      "Considered Living Collection",
      "Discover natural materials and timeless furniture in our Considered Living collection.",
    ),
  component: () => <Catalog title="The Considered Living Collection." />,
});
