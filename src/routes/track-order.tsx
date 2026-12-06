import { createFileRoute } from "@tanstack/react-router";
import { InformationPage } from "@/components/store/information-page";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/track-order")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () =>
    pageHead(
      "Order tracking",
      "Order tracking is not available yet because checkout has not been enabled and no purchase orders have been placed.",
    ),
  component: () => (
    <InformationPage
      eyebrow={"Order tracking"}
      title={"Every step, considered."}
      paragraphs={[
        "Order tracking is not available yet because checkout has not been enabled and no purchase orders have been placed.",
        "When real orders are supported, tracking details and delivery updates will appear in your customer account.",
      ]}
    />
  ),
});
