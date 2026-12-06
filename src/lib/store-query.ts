import { queryOptions } from "@tanstack/react-query";
import { getStore } from "./store.functions";
export const storeQuery = queryOptions({
  queryKey: ["store"],
  queryFn: () => getStore(),
  staleTime: 60000,
});
export const pageHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} | LUXE LIVING` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} | LUXE LIVING` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
