<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Application architecture

- Keep the standalone commerce app in TanStack Start with public store routes and a client-only authenticated admin subtree; physical-product checkout remains disabled until a payment provider and shipping rules are approved.
- Read public catalog data through `store.functions.ts` using a publishable client; use role-checked authenticated functions and RLS for every private admin operation.
- Centralize account state and saved bag/wishlist behavior in StoreProvider; guest selections use session storage and customer selections use owner-scoped Cloud rows.
- Store image references as Lovable asset pointers; keep semantic visual tokens and editorial layout rules in the global design system.
- Assign initial admin access only to the owner-supplied verified email through a database trigger; never use browser metadata or hardcoded passwords as authorization.
- Record stock changes with the transactional adjustment RPC; ordinary product edits must never change stock.
- Build manual WhatsApp order links with the shared store helper on product detail pages; prefilled requests do not create paid orders or require a messaging connector.
