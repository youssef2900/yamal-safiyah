import { db, J, allPosts } from "./_lib.mjs";
const TYPES = ["message", "card", "drawing", "audio"];
export default async (req) => {
  const store = db();
  if (req.method === "GET") {
    const items = (await allPosts(store)).filter(p => p.status === "approved");
    return J({ items });
  }
  if (req.method !== "POST") return J({ error: "طريقة غير مدعومة" }, 405);
  let b; try { b = await req.json(); } catch { return J({ error: "بيانات غير صالحة" }, 400); }
  if (b.website) return J({ ok: true }); // honeypot
  const type = TYPES.includes(b.type) ? b.type : "message";
  const text = String(b.text || "").trim().slice(0, 1500);
  const name = String(b.name || "").trim().slice(0, 60);
  const role = String(b.role || "").trim().slice(0, 30);
  let media = null;
  if (b.media) {
    const m = /^data:(image\/(?:jpeg|png|webp)|audio\/[a-z0-9.+-]+)(?:;[^,]*)?;base64,(.+)$/i.exec(String(b.media));
    if (!m) return J({ error: "نوع الملف غير مدعوم" }, 400);
    const buf = Buffer.from(m[2], "base64");
    if (buf.length > 4.2e6) return J({ error: "الملف أكبر من المسموح" }, 400);
    media = { ct: m[1].toLowerCase(), buf };
  }
  if (type === "message" && text.length < 3) return J({ error: "اكتبي رسالتك أولاً" }, 400);
  if (type !== "message" && !media) return J({ error: "أرفقي الملف" }, 400);
  if (type === "audio" && media && !media.ct.startsWith("audio/")) return J({ error: "أرفقي ملفاً صوتياً" }, 400);
  if (type !== "audio" && media && !media.ct.startsWith("image/")) return J({ error: "أرفقي صورة" }, 400);
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  if (media) await store.set("media/" + id, new Blob([media.buf], { type: media.ct }), { metadata: { ct: media.ct } });
  await store.setJSON("post/" + id, { id, type, text, name, role, hasMedia: !!media, status: "pending", created: Date.now() });
  return J({ ok: true });
};
export const config = { path: "/api/posts" };
