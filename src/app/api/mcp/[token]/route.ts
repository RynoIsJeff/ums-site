import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { callTool, listToolsForMcp } from "@/lib/mcp/tools";

/**
 * UMS-Hub MCP connector (Streamable HTTP, stateless, JSON responses).
 *
 * Connect it in Claude as a custom connector with the URL
 *   https://<hub domain>/api/mcp/<UMS_MCP_TOKEN>
 * The token in the path is the only credential, so keep the URL private.
 * If UMS_MCP_TOKEN is not set (or is shorter than 32 characters) the endpoint
 * answers 404 and does nothing.
 */

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const SERVER_INFO = { name: "ums-hub", title: "UMS-Hub", version: "1.1.0" };
const SUPPORTED_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const INSTRUCTIONS =
  "Tools for UMS-Hub, Ultimate Marketing Smash's social media scheduler. Times without an offset are South African time (SAST, +02:00). " +
  "Upload pictures with import_media_from_github (after pushing them to the private GitHub media inbox), upload_media or create_upload_url, then attach the returned URL in create_posts or set_post_media. " +
  "Posts are created as DRAFT by default; SCHEDULED posts go public on Facebook (and Instagram where linked) at their time, so schedule only with the owner's approval.";

function tokenMatches(given: string): boolean {
  const expected = process.env.UMS_MCP_TOKEN ?? "";
  if (expected.length < 32) return false;
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

type JsonRpcRequest = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };

function rpcResult(id: JsonRpcRequest["id"], result: unknown) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function rpcError(id: JsonRpcRequest["id"], code: number, message: string) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

async function handle(msg: JsonRpcRequest) {
  const isNotification = msg.id === undefined || msg.id === null;
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return isNotification ? null : rpcError(msg?.id, -32600, "Invalid Request");
  }

  switch (msg.method) {
    case "initialize": {
      const asked = String(msg.params?.protocolVersion ?? "");
      return rpcResult(msg.id, {
        protocolVersion: SUPPORTED_VERSIONS.includes(asked) ? asked : SUPPORTED_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return isNotification ? null : rpcResult(msg.id, {});
    case "tools/list":
      return rpcResult(msg.id, { tools: listToolsForMcp() });
    case "tools/call": {
      const name = String(msg.params?.name ?? "");
      const out = await callTool(name, msg.params?.arguments);
      return rpcResult(msg.id, {
        content: [{ type: "text", text: out.text }],
        ...(out.structured && typeof out.structured === "object" ? { structuredContent: out.structured } : {}),
        isError: out.isError,
      });
    }
    default:
      if (isNotification) return null; // e.g. notifications/initialized
      return rpcError(msg.id, -32601, `Method not found: ${msg.method}`);
  }
}

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  if (!tokenMatches(token)) return new NextResponse("Not found", { status: 404 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(rpcError(null, -32700, "Parse error"), { status: 400 });
  }

  const messages = Array.isArray(body) ? (body as JsonRpcRequest[]) : [body as JsonRpcRequest];
  const responses = (await Promise.all(messages.map(handle))).filter((r) => r !== null);

  if (responses.length === 0) return new NextResponse(null, { status: 202 });
  return NextResponse.json(Array.isArray(body) ? responses : responses[0], {
    headers: { "Cache-Control": "no-store" },
  });
}

// This server doesn't open server-to-client streams or keep sessions.
export async function GET(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  if (!tokenMatches(token)) return new NextResponse("Not found", { status: 404 });
  return new NextResponse("Method not allowed", { status: 405, headers: { Allow: "POST" } });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ token: string }> }) {
  return GET(req, ctx);
}
