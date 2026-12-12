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

## Dioli architecture
- Keep each navigation surface in its own top-level TanStack route with leaf metadata; shared navigation and preview state live around the root Outlet to preserve interactive state between pages.
- Until Clerk is configured, expose only an explicitly labeled, in-memory preview with no private data reads or writes; never substitute Cloud Auth for the requested account provider.
- Student ownership uses a verified Clerk subject mapped to a server-only student profile; all private tables remain service-role-only with RLS and no public policies until the Clerk server verifier is connected.
- Session rewards are server-authoritative and unique by session, with a database trigger requiring verified fulfillment; preview completion never assigns points or simulates n8n verification.
- Store uploaded media as Lovable asset pointers; define presentation roles in the global token-based stylesheet.
