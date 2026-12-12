import { db, J, isAdmin, allPosts } from "./_lib.mjs";
export default async (req) => {
  if (req.method !== "POST") return J({ error: "طريقة غير مدعومة" }, 405);
  let b; try { b = await req.json(); } catch { return J({ error: "بيانات غير صالحة" }, 400); }
  if (!process.env.ADMIN_PASSWORD) return J({ error: "لم تُضبط كلمة مرور الإدارة ADMIN_PASSWORD في إعدادات Netlify" }, 500);
  if (!isAdmin(String(b.pw || ""))) return J({ error: "كلمة المرور غير صحيحة" }, 401);
  const store = db();
  const id = String(b.id || "");
  if (b.action === "list") return J({ items: await allPosts(store) });
  if (!/^[a-z0-9]+$/.test(id)) return J({ error: "معرّف غير صالح" }, 400);
  const p = await store.get("post/" + id, { type: "json" });
  if (!p) return J({ error: "غير موجودة" }, 404);
  if (b.action === "approve" || b.action === "hide") { p.status = b.action === "approve" ? "approved" : "pending"; await store.setJSON("post/" + id, p); return J({ ok: true }); }
  if (b.action === "delete") { await store.delete("post/" + id); await store.delete("media/" + id); return J({ ok: true }); }
  return J({ error: "إجراء غير معروف" }, 400);
};
export const config = { path: "/api/admin" };
