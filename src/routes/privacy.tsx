import { createFileRoute } from "@tanstack/react-router";
import { InformationPage } from "@/components/store/information-page";
import { storeQuery, pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/privacy")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storeQuery),
  head: () =>
    pageHead(
      "Privacy",
      "Customer profile details, saved bags and wishlists are stored securely and restricted to the account owner. Contact messages are available only to authorized store administrators.",
    ),
  component: () => (
    <InformationPage
      eyebrow={"Privacy"}
      title={"Your space. Your privacy."}
      paragraphs={[
        "Customer profile details, saved bags and wishlists are stored securely and restricted to the account owner. Contact messages are available only to authorized store administrators.",
        "This store is in preparation. A complete privacy notice covering the legal business identity, retention periods, service providers and data rights will be published before launch.",
      ]}
    />
  ),
});
