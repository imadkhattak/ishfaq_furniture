import { createFileRoute } from "@tanstack/react-router";
import { InformationPage } from "@/components/store/information-page";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/faq")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () =>
    pageHead(
      "Frequently asked questions",
      "Can I place an order? Not yet. The catalog is sample inventory while checkout and delivery are configured. No payments are taken.",
    ),
  component: () => (
    <InformationPage
      eyebrow={"Frequently asked questions"}
      title={"A little clarity."}
      paragraphs={[
        "Can I place an order? Not yet. The catalog is sample inventory while checkout and delivery are configured. No payments are taken.",
        "Can I save my favorite pieces? Yes. Use the heart beside a piece. Signed-in customers keep their wishlist with their account; guest selections stay in the current browser session.",
        "How do I contact the team? The contact form sends your message directly to the private store inbox.",
      ]}
    />
  ),
});
