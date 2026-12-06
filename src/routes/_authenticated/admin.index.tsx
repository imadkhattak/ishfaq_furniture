import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/store/admin-page";
import { pageHead } from "@/lib/store-query";
export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => pageHead("Store administration", "Authorized LUXE LIVING store overview."),
  component: () => <AdminPage />,
});
