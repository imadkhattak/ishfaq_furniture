import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/store/admin-page";
import { pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/_authenticated/admin/$section")({
  head: ({ params }) =>
    pageHead(`${params.section} administration`, "Manage authorized LUXE LIVING store operations."),
  component: Section,
});
function Section() {
  const { section } = Route.useParams();
  return <AdminPage section={section} />;
}
