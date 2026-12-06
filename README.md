# LUXE LIVING

Standalone furniture store built with TanStack Start, React, Tailwind CSS and Lovable Cloud. The supported runtime is a Cloudflare Worker, not a Node.js server or Next.js application.

## Implemented

- Editorial homepage with original furniture photography.
- 8 categories and 25 clearly identified sample products.
- Product browsing, keyword/SKU search, category/price filters and price sorting.
- Product pages, session-based guest bags/wishlists and account-owned saved items.
- Email/password, Google and Lovable sign-in, profile editing and password recovery.
- Protected administration: actual record counts, product create/edit/archive, transactional stock adjustments, contact inbox statuses, CSV exports, website name/announcement/headline settings and activity records.

## Not production-ready yet

Payments are intentionally disabled. No order or payment success is fabricated. Payment approval, seller business information, shipping/tax rules, commercial legal policies and real product data are required before trading.

Advanced order/return/refund workflows, coupons, product reviews, shipping configuration, multi-staff permission management, newsletter, full financial analytics and comprehensive media galleries are not implemented yet.

## Administrator setup

Create an account with the owner-supplied administrator email and confirm the email address. The database grants the admin role only after confirmation. Then sign in and open `/admin`. No administrator password is stored in source. Browser account metadata cannot grant permissions.

## Database and environment

Applied SQL migrations and sample catalog seed are in `drizzle/migrations`. The migration tool owns the journal and schema. Never edit applied migrations; use additive migrations.

Cloud manages public browser connection variables in `.env`. Commit that generated file for published builds; never put private payment or email credentials there. Private integration credentials belong in Lovable Project Settings → Secrets. A Worker server uses unprefixed server variables only inside handlers.

## Testing

Run `bunx vitest run --maxWorkers=2`. Shopping-rule and routing tests are retained in `src/test`.

Verified using Playwright: desktop/mobile image loading and no mobile overflow, guest add-to-bag, contact creation, signed-in profile/bag/wishlist persistence, customer denial from admin, and temporary-admin product creation, stock history, message resolution, settings and archiving. Test records and the temporary admin grant were removed. Verification used a temporary test account, not the owner's account. No real payment journey has been verified.

## Deployment

Use Lovable Publish after inspecting the preview. Configure a custom domain in Lovable when ready. Re-publish after server-secret changes. Do not launch commercial checkout until payment webhooks, stock reservation, delivery/tax configuration and production legal policies are implemented and tested end to end.

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
