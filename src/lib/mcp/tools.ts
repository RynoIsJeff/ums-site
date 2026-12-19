import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Tools for the UMS-Hub MCP connector (see src/app/api/mcp/[token]/route.ts).
 *
 * Everything here runs server-side with the service role key and Prisma.
 * Nothing in this file is ever sent to the browser.
 *
 * Safety rules baked in:
 * - Posts are created as DRAFT unless status "SCHEDULED" is asked for explicitly.
 * - Published or in-flight posts (PUBLISHED, PROCESSING) are never changed or deleted.
 * - Media must live in this project's public "social-media" bucket, so every
 *   picture the cron job publishes is one that went through the hub's own storage.
 */

const BUCKET = "social-media";
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB for direct uploads; bigger files use create_upload_url
const MAX_POSTS_PER_CALL = 200;
const LOCKED_STATUSES = ["PUBLISHED", "PROCESSING"] as const;

const ALLOWED_CONTENT_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Same rule as the hub's post form: a time without an offset is South African time (SAST, +02:00). */
function parseSastDatetime(value: string): Date {
  const hasTimezone = value.endsWith("Z") || /[+-]\d{2}:?\d{2}$/.test(value);
  const d = new Date(hasTimezone ? value : `${value}+02:00`);
  if (Number.isNaN(d.getTime())) throw new ToolError(`Invalid date/time: "${value}"`);
  return d;
}

function toSast(d: Date | null | undefined): string | null {
  if (!d) return null;
  const shifted = new Date(d.getTime() + 2 * 60 * 60 * 1000);
  return shifted.toISOString().replace(/\.\d{3}Z$/, "+02:00");
}

function bucketPublicPrefix(): string {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
  return `${base}/storage/v1/object/public/${BUCKET}/`;
}

function assertBucketUrl(url: string) {
  if (!url.startsWith(bucketPublicPrefix())) {
    throw new ToolError(
      `Media URL must be a public URL in the hub's "${BUCKET}" storage bucket (upload it first with upload_media or create_upload_url): ${url}`
    );
  }
}

function newObjectPath(filename: string, contentType: string): string {
  const fromName = (filename.split(".").pop() ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const ext = ALLOWED_CONTENT_TYPES[contentType] ?? (fromName || "bin");
  return `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
}

function requireServiceKey() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    throw new ToolError("SUPABASE_SERVICE_ROLE_KEY / NEXT_PUBLIC_SUPABASE_URL are not configured on the server.");
  }
}

/** The hub user that posts made through the connector are credited to. */
async function connectorUserId(): Promise<string | null> {
  const email = process.env.UMS_MCP_ACTOR_EMAIL || process.env.HUB_BOOTSTRAP_EMAIL;
  if (!email) return null;
  const user = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" }, isActive: true },
    select: { id: true },
  });
  return user?.id ?? null;
}

export class ToolError extends Error {}

const MediaInput = z.object({
  url: z.string().url().describe("Public URL in the hub's social-media bucket (from upload_media or create_upload_url)."),
  type: z.enum(["IMAGE", "VIDEO"]).default("IMAGE"),
  altText: z.string().max(1000).optional(),
});

function serializePost(p: {
  id: string;
  clientId: string;
  socialPageId: string | null;
  status: string;
  caption: string;
  scheduledFor: Date | null;
  publishedAt: Date | null;
  publishedUrl: string | null;
  lastError: string | null;
  socialPage?: { pageName: string } | null;
  media?: { mediaType: string; mediaUrl: string; sortOrder: number }[];
}) {
  return {
    id: p.id,
    clientId: p.clientId,
    pageId: p.socialPageId,
    pageName: p.socialPage?.pageName ?? null,
    status: p.status,
    scheduledForSast: toSast(p.scheduledFor),
    publishedAtSast: toSast(p.publishedAt),
    publishedUrl: p.publishedUrl,
    lastError: p.lastError,
    caption: p.caption,
    media: (p.media ?? [])
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((m) => ({ type: m.mediaType, url: m.mediaUrl })),
  };
}

// ---------------------------------------------------------------------------
// Tool definitions
// ---------------------------------------------------------------------------

type ToolDef<S extends z.ZodTypeAny> = {
  name: string;
  title: string;
  description: string;
  input: S;
  annotations: { readOnlyHint?: boolean; destructiveHint?: boolean; idempotentHint?: boolean; openWorldHint?: boolean };
  run: (args: z.infer<S>) => Promise<unknown>;
};

function defineTool<S extends z.ZodTypeAny>(def: ToolDef<S>): ToolDef<S> {
  return def;
}

const listClients = defineTool({
  name: "list_clients",
  title: "List clients",
  description: "List hub clients (id, company name, status). Use the id with list_pages and create_posts.",
  input: z.object({
    search: z.string().max(100).optional().describe("Optional text to match in the company name."),
  }),
  annotations: { readOnlyHint: true },
  run: async ({ search }) => {
    const clients = await prisma.client.findMany({
      where: search ? { companyName: { contains: search, mode: "insensitive" } } : undefined,
      select: { id: true, companyName: true, status: true },
      orderBy: { companyName: "asc" },
      take: 200,
    });
    return { clients };
  },
});

const listPages = defineTool({
  name: "list_pages",
  title: "List social pages",
  description:
    "List connected Facebook pages (id, name, client, whether Instagram cross-posting is linked). Posts go to pages by these ids.",
  input: z.object({
    clientId: z.string().optional().describe("Only pages of this client."),
  }),
  annotations: { readOnlyHint: true },
  run: async ({ clientId }) => {
    const pages = await prisma.socialPage.findMany({
      where: clientId ? { socialAccount: { clientId } } : undefined,
      select: {
        id: true,
        pageName: true,
        provider: true,
        instagramBusinessAccountId: true,
        pageAccessTokenEncrypted: true,
        socialAccount: { select: { clientId: true, client: { select: { companyName: true } } } },
      },
      orderBy: { pageName: "asc" },
    });
    return {
      pages: pages.map((p) => ({
        id: p.id,
        pageName: p.pageName,
        provider: p.provider,
        clientId: p.socialAccount.clientId,
        clientName: p.socialAccount.client.companyName,
        instagramLinked: !!p.instagramBusinessAccountId,
        canPublish: !!p.pageAccessTokenEncrypted,
      })),
    };
  },
});

const uploadMedia = defineTool({
  name: "upload_media",
  title: "Upload a picture or video",
  description:
    "Upload a file to the hub's social-media bucket and get its public URL for create_posts / set_post_media. Give either dataBase64 (the file's bytes, base64) or sourceUrl (an https link the server downloads). Max 15 MB; for bigger files use create_upload_url.",
  input: z.object({
    filename: z.string().min(1).max(200),
    contentType: z.enum(Object.keys(ALLOWED_CONTENT_TYPES) as [string, ...string[]]),
    dataBase64: z.string().optional(),
    sourceUrl: z.string().url().optional(),
  }),
  annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  run: async ({ filename, contentType, dataBase64, sourceUrl }) => {
    requireServiceKey();
    if (!!dataBase64 === !!sourceUrl) throw new ToolError("Give exactly one of dataBase64 or sourceUrl.");

    let bytes: Uint8Array;
    if (dataBase64) {
      const clean = dataBase64.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
      if (clean.length > Math.ceil((MAX_UPLOAD_BYTES * 4) / 3) + 4) throw new ToolError("File too large (max 15 MB).");
      bytes = new Uint8Array(Buffer.from(clean, "base64"));
    } else {
      const u = new URL(sourceUrl!);
      if (u.protocol !== "https:") throw new ToolError("sourceUrl must be https.");
      const res = await fetch(u, { redirect: "follow" });
      if (!res.ok) throw new ToolError(`Download failed: HTTP ${res.status}`);
      const len = Number(res.headers.get("content-length") ?? "0");
      if (len > MAX_UPLOAD_BYTES) throw new ToolError("File too large (max 15 MB).");
      bytes = new Uint8Array(await res.arrayBuffer());
    }
    if (bytes.byteLength === 0) throw new ToolError("The file is empty.");
    if (bytes.byteLength > MAX_UPLOAD_BYTES) throw new ToolError("File too large (max 15 MB).");

    const supabase = createAdminClient();
    const path = newObjectPath(filename, contentType);
    const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType, upsert: false });
    if (error) throw new ToolError(`Upload failed: ${error.message}`);
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return { url: data.publicUrl, bytes: bytes.byteLength, contentType };
  },
});

// ---------------------------------------------------------------------------
// GitHub media inbox
//
// Claude sessions can push files to GitHub but can't reach Supabase directly.
// So Claude pushes a picture to a private "inbox" repo, then calls this tool;
// the hub fetches it server-side with a read-only token and stores it in the
// social-media bucket like any other upload.
// ---------------------------------------------------------------------------

const EXT_TO_CONTENT_TYPE: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  mp4: "video/mp4",
  mov: "video/quicktime",
};

const importMediaFromGithub = defineTool({
  name: "import_media_from_github",
  title: "Import a picture from the GitHub inbox",
  description:
    "Copy a picture or video that was pushed to the private GitHub media inbox repo into the hub's social-media bucket, and get its public URL for create_posts / set_post_media. Give the file's path in the repo (e.g. 2027-01/duram-1-15-jan.jpg) and optionally the branch or commit. Max 15 MB.",
  input: z.object({
    path: z
      .string()
      .min(1)
      .max(300)
      .regex(/^(?!\/)(?!.*\.\.)[A-Za-z0-9._\-\/ ]+$/, "Use a plain relative path inside the repo."),
    ref: z.string().max(100).regex(/^[A-Za-z0-9._\-\/]+$/).optional().describe("Branch, tag or commit; defaults to the repo's default branch."),
  }),
  annotations: { readOnlyHint: false, destructiveHint: false },
  run: async ({ path, ref }) => {
    requireServiceKey();
    const token = process.env.GITHUB_MEDIA_TOKEN;
    const repo = process.env.GITHUB_MEDIA_REPO || "RynoIsJeff/ums-media-inbox";
    if (!token) throw new ToolError("GITHUB_MEDIA_TOKEN is not configured on the server.");
    if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) throw new ToolError("GITHUB_MEDIA_REPO must look like owner/repo.");

    const ext = (path.split(".").pop() ?? "").toLowerCase();
    const contentType = EXT_TO_CONTENT_TYPE[ext];
    if (!contentType) throw new ToolError(`Unsupported file type ".${ext}". Use jpg, png, webp, gif, mp4 or mov.`);

    const encodedPath = path.split("/").map(encodeURIComponent).join("/");
    const url = `https://api.github.com/repos/${repo}/contents/${encodedPath}${ref ? `?ref=${encodeURIComponent(ref)}` : ""}`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.raw",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "ums-hub",
      },
      cache: "no-store",
    });
    if (res.status === 404) throw new ToolError(`Not found in ${repo}: ${path}${ref ? ` @ ${ref}` : ""}`);
    if (!res.ok) throw new ToolError(`GitHub returned HTTP ${res.status} for ${path}.`);
    const len = Number(res.headers.get("content-length") ?? "0");
    if (len > MAX_UPLOAD_BYTES) throw new ToolError("File too large (max 15 MB).");
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.byteLength === 0) throw new ToolError("The file is empty.");
    if (bytes.byteLength > MAX_UPLOAD_BYTES) throw new ToolError("File too large (max 15 MB).");

    const supabase = createAdminClient();
    const objectPath = newObjectPath(path.split("/").pop() ?? "upload", contentType);
    const { error } = await supabase.storage.from(BUCKET).upload(objectPath, bytes, { contentType, upsert: false });
    if (error) throw new ToolError(`Upload failed: ${error.message}`);
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(objectPath);
    return { url: data.publicUrl, bytes: bytes.byteLength, contentType, source: `${repo}/${path}${ref ? `@${ref}` : ""}` };
  },
});

const createUploadUrl = defineTool({
  name: "create_upload_url",
  title: "Get a one-time upload link",
  description:
    "Get a signed link (valid 1 hour) to upload one file straight to the hub's social-media bucket, e.g. `curl -X PUT -H 'Content-Type: image/jpeg' --data-binary @file.jpg '<signedUrl>'`. Returns the public URL the file will have.",
  input: z.object({
    filename: z.string().min(1).max(200),
    contentType: z.enum(Object.keys(ALLOWED_CONTENT_TYPES) as [string, ...string[]]),
  }),
  annotations: { readOnlyHint: false, destructiveHint: false },
  run: async ({ filename, contentType }) => {
    requireServiceKey();
    const supabase = createAdminClient();
    const path = newObjectPath(filename, contentType);
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !data) throw new ToolError(`Could not create upload link: ${error?.message ?? "unknown error"}`);
    const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return {
      signedUrl: data.signedUrl,
      method: "PUT",
      headers: { "Content-Type": contentType },
      publicUrl: pub.publicUrl,
      expiresInSeconds: 3600,
    };
  },
});

const listPosts = defineTool({
  name: "list_posts",
  title: "List posts",
  description:
    "List posts with their status, time (SAST), page and attached media. Filter by client, page, status and a time window. Newest scheduled time first unless order is 'asc'.",
  input: z.object({
    clientId: z.string().optional(),
    pageId: z.string().optional(),
    status: z.enum(["DRAFT", "SCHEDULED", "PROCESSING", "PUBLISHED", "FAILED", "CANCELLED"]).optional(),
    from: z.string().optional().describe("Earliest scheduled time, e.g. 2027-01-01T00:00 (SAST if no offset)."),
    to: z.string().optional().describe("Latest scheduled time (SAST if no offset)."),
    captionContains: z.string().max(200).optional(),
    order: z.enum(["asc", "desc"]).default("desc"),
    limit: z.number().int().min(1).max(200).default(50),
  }),
  annotations: { readOnlyHint: true },
  run: async ({ clientId, pageId, status, from, to, captionContains, order, limit }) => {
    const scheduledFor =
      from || to
        ? { ...(from ? { gte: parseSastDatetime(from) } : {}), ...(to ? { lte: parseSastDatetime(to) } : {}) }
        : undefined;
    const posts = await prisma.socialPost.findMany({
      where: {
        ...(clientId ? { clientId } : {}),
        ...(pageId ? { socialPageId: pageId } : {}),
        ...(status ? { status } : {}),
        ...(scheduledFor ? { scheduledFor } : {}),
        ...(captionContains ? { caption: { contains: captionContains, mode: "insensitive" as const } } : {}),
      },
      include: { socialPage: { select: { pageName: true } }, media: true },
      orderBy: [{ scheduledFor: order }, { createdAt: order }],
      take: limit,
    });
    return { count: posts.length, posts: posts.map(serializePost) };
  },
});

const createPosts = defineTool({
  name: "create_posts",
  title: "Create posts",
  description:
    "Create one post per (page × entry), each with the same media. Times without an offset are SAST. status defaults to DRAFT (nothing goes out); use SCHEDULED only once the hub owner has approved, and then every entry needs a future scheduledFor. The publish job posts SCHEDULED posts within 5 minutes of their time.",
  input: z.object({
    clientId: z.string().min(1),
    pageIds: z.array(z.string().min(1)).min(1).max(50),
    entries: z
      .array(
        z.object({
          caption: z.string().min(1).max(63206),
          scheduledFor: z.string().optional().describe("e.g. 2027-01-01T12:00 (SAST)"),
        })
      )
      .min(1)
      .max(100),
    media: z.array(MediaInput).max(10).default([]),
    status: z.enum(["DRAFT", "SCHEDULED"]).default("DRAFT"),
  }),
  annotations: { readOnlyHint: false, destructiveHint: false },
  run: async ({ clientId, pageIds, entries, media, status }) => {
    const uniquePageIds = [...new Set(pageIds)];
    if (uniquePageIds.length * entries.length > MAX_POSTS_PER_CALL) {
      throw new ToolError(`That would create ${uniquePageIds.length * entries.length} posts; max ${MAX_POSTS_PER_CALL} per call.`);
    }
    media.forEach((m) => assertBucketUrl(m.url));
    if (media.some((m) => m.type === "VIDEO") && media.length > 1) {
      throw new ToolError("A post can have one video, or one or more images, not both.");
    }

    const client = await prisma.client.findUnique({ where: { id: clientId }, select: { id: true } });
    if (!client) throw new ToolError(`Client not found: ${clientId}`);

    const pages = await prisma.socialPage.findMany({
      where: { id: { in: uniquePageIds }, socialAccount: { clientId } },
      select: { id: true, pageName: true },
    });
    if (pages.length !== uniquePageIds.length) {
      const found = new Set(pages.map((p) => p.id));
      throw new ToolError(`These pages don't belong to this client: ${uniquePageIds.filter((id) => !found.has(id)).join(", ")}`);
    }

    const now = new Date();
    const parsed = entries.map((e) => ({
      caption: e.caption.trim(),
      scheduledFor: e.scheduledFor ? parseSastDatetime(e.scheduledFor) : null,
    }));
    if (status === "SCHEDULED") {
      const bad = parsed.findIndex((e) => !e.scheduledFor || e.scheduledFor <= now);
      if (bad >= 0) throw new ToolError(`Entry ${bad + 1} needs a scheduledFor in the future to be SCHEDULED.`);
    }

    const createdById = await connectorUserId();
    const created = await prisma.$transaction(async (tx) => {
      const out: { id: string; pageId: string; pageName: string; scheduledForSast: string | null }[] = [];
      for (const page of pages) {
        for (const e of parsed) {
          const post = await tx.socialPost.create({
            data: {
              clientId,
              socialPageId: page.id,
              provider: "META",
              status,
              caption: e.caption,
              scheduledFor: e.scheduledFor,
              createdById,
              media: media.length
                ? {
                    create: media.map((m, i) => ({
                      mediaType: m.type,
                      mediaUrl: m.url,
                      altText: m.altText ?? null,
                      sortOrder: i,
                    })),
                  }
                : undefined,
            },
            select: { id: true },
          });
          out.push({ id: post.id, pageId: page.id, pageName: page.pageName, scheduledForSast: toSast(e.scheduledFor) });
        }
      }
      if (status === "SCHEDULED") {
        await tx.auditLog.create({
          data: {
            action: "SOCIAL_POST_SCHEDULED",
            actorUserId: createdById,
            clientId,
            entityType: "SocialPost",
            metadata: { via: "mcp", count: out.length, postIds: out.map((p) => p.id) },
          },
        });
      }
      return out;
    }, { timeout: 30_000 });

    return { status, count: created.length, posts: created };
  },
});

const setPostMedia = defineTool({
  name: "set_post_media",
  title: "Replace posts' media",
  description:
    "Replace the pictures/video on existing posts (DRAFT, SCHEDULED, FAILED or CANCELLED). Pass an empty media list to make them text-only. Published or publishing posts are skipped.",
  input: z.object({
    postIds: z.array(z.string().min(1)).min(1).max(MAX_POSTS_PER_CALL),
    media: z.array(MediaInput).max(10),
  }),
  annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true },
  run: async ({ postIds, media }) => {
    media.forEach((m) => assertBucketUrl(m.url));
    if (media.some((m) => m.type === "VIDEO") && media.length > 1) {
      throw new ToolError("A post can have one video, or one or more images, not both.");
    }
    const posts = await prisma.socialPost.findMany({
      where: { id: { in: postIds } },
      select: { id: true, status: true },
    });
    const editable = posts.filter((p) => !(LOCKED_STATUSES as readonly string[]).includes(p.status)).map((p) => p.id);
    const skipped = posts.filter((p) => !editable.includes(p.id)).map((p) => ({ id: p.id, status: p.status }));
    const found = new Set(posts.map((p) => p.id));
    const notFound = postIds.filter((id) => !found.has(id));

    await prisma.$transaction(async (tx) => {
      await tx.socialPostMedia.deleteMany({ where: { socialPostId: { in: editable } } });
      if (media.length) {
        await tx.socialPostMedia.createMany({
          data: editable.flatMap((socialPostId) =>
            media.map((m, i) => ({
              socialPostId,
              mediaType: m.type,
              mediaUrl: m.url,
              altText: m.altText ?? null,
              sortOrder: i,
            }))
          ),
        });
      }
    }, { timeout: 30_000 });

    return { updated: editable.length, skipped, notFound };
  },
});

const setPostStatus = defineTool({
  name: "set_post_status",
  title: "Schedule, unschedule or cancel posts",
  description:
    "Change posts between DRAFT, SCHEDULED and CANCELLED. SCHEDULED needs a future scheduled time on the post and makes it go public at that time, so only do it once the hub owner has approved. Published or publishing posts are skipped.",
  input: z.object({
    postIds: z.array(z.string().min(1)).min(1).max(MAX_POSTS_PER_CALL),
    status: z.enum(["DRAFT", "SCHEDULED", "CANCELLED"]),
  }),
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
  run: async ({ postIds, status }) => {
    const now = new Date();
    const posts = await prisma.socialPost.findMany({
      where: { id: { in: postIds } },
      select: { id: true, status: true, scheduledFor: true, socialPageId: true, clientId: true },
    });
    const skipped: { id: string; reason: string }[] = [];
    const ok: string[] = [];
    for (const p of posts) {
      if ((LOCKED_STATUSES as readonly string[]).includes(p.status)) skipped.push({ id: p.id, reason: p.status });
      else if (status === "SCHEDULED" && (!p.scheduledFor || p.scheduledFor <= now)) skipped.push({ id: p.id, reason: "no future scheduled time" });
      else if (status === "SCHEDULED" && !p.socialPageId) skipped.push({ id: p.id, reason: "no page" });
      else ok.push(p.id);
    }
    const found = new Set(posts.map((p) => p.id));
    const notFound = postIds.filter((id) => !found.has(id));

    if (ok.length) {
      await prisma.socialPost.updateMany({
        where: { id: { in: ok }, status: { notIn: [...LOCKED_STATUSES] } },
        data: { status, ...(status === "SCHEDULED" ? { lastError: null } : {}) },
      });
      if (status === "SCHEDULED") {
        const actorUserId = await connectorUserId();
        await prisma.auditLog.create({
          data: {
            action: "SOCIAL_POST_SCHEDULED",
            actorUserId,
            clientId: posts.find((p) => p.id === ok[0])?.clientId ?? null,
            entityType: "SocialPost",
            metadata: { via: "mcp", count: ok.length, postIds: ok },
          },
        });
      }
    }
    return { status, updated: ok.length, skipped, notFound };
  },
});

const deletePosts = defineTool({
  name: "delete_posts",
  title: "Delete unpublished posts",
  description:
    "Permanently delete posts that haven't gone out (DRAFT, SCHEDULED, FAILED or CANCELLED) and their media rows. Published or publishing posts are never deleted here. The uploaded files themselves stay in storage.",
  input: z.object({
    postIds: z.array(z.string().min(1)).min(1).max(MAX_POSTS_PER_CALL),
  }),
  annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true },
  run: async ({ postIds }) => {
    const posts = await prisma.socialPost.findMany({
      where: { id: { in: postIds } },
      select: { id: true, status: true },
    });
    const deletable = posts.filter((p) => !(LOCKED_STATUSES as readonly string[]).includes(p.status)).map((p) => p.id);
    const skipped = posts.filter((p) => !deletable.includes(p.id)).map((p) => ({ id: p.id, status: p.status }));
    const found = new Set(posts.map((p) => p.id));
    const notFound = postIds.filter((id) => !found.has(id));
    const { count } = await prisma.socialPost.deleteMany({
      where: { id: { in: deletable }, status: { notIn: [...LOCKED_STATUSES] } },
    });
    return { deleted: count, skipped, notFound };
  },
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const TOOLS: ToolDef<any>[] = [
  listClients,
  listPages,
  uploadMedia,
  importMediaFromGithub,
  createUploadUrl,
  listPosts,
  createPosts,
  setPostMedia,
  setPostStatus,
  deletePosts,
];

export function listToolsForMcp() {
  return TOOLS.map((t) => ({
    name: t.name,
    title: t.title,
    description: t.description,
    inputSchema: z.toJSONSchema(t.input, { io: "input" }),
    annotations: t.annotations,
  }));
}

export async function callTool(name: string, rawArgs: unknown) {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return { isError: true, text: `Unknown tool: ${name}` };
  const parsed = tool.input.safeParse(rawArgs ?? {});
  if (!parsed.success) {
    return { isError: true, text: `Invalid arguments: ${z.prettifyError(parsed.error)}` };
  }
  try {
    const result = await tool.run(parsed.data);
    return { isError: false, text: JSON.stringify(result, null, 2), structured: result };
  } catch (err) {
    if (err instanceof ToolError) return { isError: true, text: err.message };
    console.error(`[mcp] tool ${name} failed:`, err);
    return { isError: true, text: `Tool ${name} failed on the server.` };
  }
}
