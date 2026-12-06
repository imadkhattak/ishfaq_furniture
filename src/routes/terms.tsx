import { createFileRoute } from "@tanstack/react-router";
import { InformationPage } from "@/components/store/information-page";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/terms")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () =>
    pageHead(
      "Terms & conditions",
      "This is a pre-launch store with sample furniture and sample prices. Checkout is not accepting payments, and adding a product to your bag does not create an order.",
    ),
  component: () => (
    <InformationPage
      eyebrow={"Terms & conditions"}
      title={"The details that matter."}
      paragraphs={[
        "This is a pre-launch store with sample furniture and sample prices. Checkout is not accepting payments, and adding a product to your bag does not create an order.",
        "Final legal terms, business details, delivery policies and customer rights will be published before trading begins.",
      ]}
    />
  ),
});
