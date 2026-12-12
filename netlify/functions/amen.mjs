import { db, J } from "./_lib.mjs";
export default async (req) => {
  const store = db();
  const cur = (await store.get("amen", { type: "json" })) || { n: 0 };
  if (req.method === "POST") { cur.n = (cur.n || 0) + 1; await store.setJSON("amen", cur); }
  return J({ n: cur.n || 0 });
};
export const config = { path: "/api/amen" };
