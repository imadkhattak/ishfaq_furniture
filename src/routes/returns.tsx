import { createFileRoute } from "@tanstack/react-router";
import { InformationPage } from "@/components/store/information-page";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/returns")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () =>
    pageHead(
      "Returns & refunds",
      "The returns policy is being prepared and is not yet a final commercial policy. Orders and payments are currently disabled.",
    ),
  component: () => (
    <InformationPage
      eyebrow={"Returns & refunds"}
      title={"A considered choice."}
      paragraphs={[
        "The returns policy is being prepared and is not yet a final commercial policy. Orders and payments are currently disabled.",
        "Return windows, product eligibility, collection costs and refund timeframes will be published before the store accepts purchases.",
      ]}
    />
  ),
});
