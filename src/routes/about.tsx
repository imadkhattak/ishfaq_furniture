import { createFileRoute } from "@tanstack/react-router";
import { InformationPage } from "@/components/store/information-page";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/about")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () =>
    pageHead(
      "Our story",
      "We believe the best spaces feel like you. LUXE LIVING brings together natural textures, considered shapes and furniture with timeless character.",
    ),
  component: () => (
    <InformationPage
      eyebrow={"Our story"}
      title={"A home, thoughtfully considered."}
      paragraphs={[
        "We believe the best spaces feel like you. LUXE LIVING brings together natural textures, considered shapes and furniture with timeless character.",
        "From the first coffee of the morning to a gathering that lasts all evening, our collection celebrates the everyday moments that make a home.",
      ]}
    />
  ),
});
