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

## Project rules

- Food data, search normalization and the meal-check rule live in `src/data/foods.ts` as static data (no backend) — one source for every page and for `src/test/tayebat-rules.test.ts`.
- The bottom nav and fixed disclaimer banner live in `AppShell` wrapped around `<Outlet />` in `__root.tsx`, so every page shows them.

- Food and recipe photos are CDN asset pointers in `src/assets/foods/<food-id>.asset.json` and `src/assets/recipes/<recipe-id>.asset.json`, picked up by id via `import.meta.glob` in the data files — adding a photo needs no code change.
- Mobile store releases use the shared release-policy scripts and environment-only upload signing; reject Google test AdMob identifiers before release to avoid unsigned or test-ad submissions.
- Capacitor mobile builds bundle offline web resources and sync native projects; source downloads omit dependencies and generated resources, which are delivered as a separate web-resource archive.
- Sitemap URLs derive from the router with required staticData.sitemap decisions; omit lastmod without authoritative page-specific dates to avoid stale route lists and misleading freshness.
