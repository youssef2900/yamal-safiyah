import { getStore } from "@netlify/blobs";
export const db = () => getStore({ name: "yamal", consistency: "strong" });
export const J = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
export const isAdmin = (pw) => { const real = process.env.ADMIN_PASSWORD || ""; return real.length > 0 && pw === real; };
export async function allPosts(store) {
  const { blobs } = await store.list({ prefix: "post/" });
  const items = (await Promise.all(blobs.map(b => store.get(b.key, { type: "json" })))).filter(Boolean);
  return items.sort((a, b) => b.created - a.created);
}
