import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/store/catalog";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/shop/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () =>
    pageHead("Shop furniture", "Browse considered sofas, beds, storage and dining furniture."),
  component: () => <Catalog />,
});
