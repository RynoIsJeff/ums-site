# UMS-Hub connector for Claude (MCP)

`/api/mcp/<UMS_MCP_TOKEN>` is a small [Model Context Protocol](https://modelcontextprotocol.io) server inside the hub. It lets Claude upload promo pictures to the `social-media` bucket and create, schedule, re-picture and delete social posts, so the right picture lands on the right posts without using the hub's upload screen.

## Tools

| Tool | What it does |
|---|---|
| `list_clients` | Clients and their ids |
| `list_pages` | Connected Facebook pages, their client, Instagram link |
| `upload_media` | Upload a file (base64 or https link, max 15 MB) to `social-media`, returns its public URL |
| `create_upload_url` | One-hour signed PUT link for bigger files, plus the public URL |
| `list_posts` | Posts by client / page / status / time window, with media |
| `create_posts` | One post per page × entry, same media on each. **DRAFT by default** |
| `set_post_media` | Replace the pictures on unpublished posts |
| `set_post_status` | DRAFT ↔ SCHEDULED ↔ CANCELLED |
| `delete_posts` | Delete unpublished posts |

Times without an offset are SAST (+02:00), same as the hub's post form. Published and publishing posts are never changed or deleted by the connector. Media URLs must be in this project's `social-media` bucket. Posts are published by the existing `/api/cron/social-publish` job, unchanged.

## Turning it on

1. Merge the PR and let Vercel deploy.
2. In Vercel → Project `ums` → Settings → Environment Variables, add `UMS_MCP_TOKEN` (Production) with `openssl rand -hex 32`, then redeploy. `SUPABASE_SERVICE_ROLE_KEY` must already be set (the upload screen needs it too).
3. In Claude → Settings → Connectors → Add custom connector, name it `UMS-Hub` and use `https://<hub domain>/api/mcp/<UMS_MCP_TOKEN>`. No OAuth fields.

The token in the URL is the only credential. Keep the URL private; to revoke, change `UMS_MCP_TOKEN` and redeploy.
