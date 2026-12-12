import { db, isAdmin } from "./_lib.mjs";
export default async (req) => {
  const u = new URL(req.url);
  const id = u.searchParams.get("id") || "";
  if (!/^[a-z0-9]+$/.test(id)) return new Response("not found", { status: 404 });
  const store = db();
  const post = await store.get("post/" + id, { type: "json" });
  const admin = isAdmin(u.searchParams.get("k") || "");
  if (!post || (post.status !== "approved" && !admin)) return new Response("not found", { status: 404 });
  const r = await store.getWithMetadata("media/" + id, { type: "arrayBuffer" });
  if (!r) return new Response("not found", { status: 404 });
  return new Response(r.data, { headers: { "content-type": r.metadata?.ct || "application/octet-stream", "cache-control": admin ? "no-store" : "public, max-age=86400" } });
};
export const config = { path: "/api/media" };
