import { createFileRoute } from "@tanstack/react-router";
import { InformationPage } from "@/components/store/information-page";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/shipping")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () =>
    pageHead(
      "Delivery information",
      "Delivery rates, service areas, estimated timeframes and assembly options are being finalized. No orders are accepted until these details are available.",
    ),
  component: () => (
    <InformationPage
      eyebrow={"Delivery information"}
      title={"Beautiful things are worth the care."}
      paragraphs={[
        "Delivery rates, service areas, estimated timeframes and assembly options are being finalized. No orders are accepted until these details are available.",
        "Before launch, each order will show the delivery charge and available services before payment.",
      ]}
    />
  ),
});
