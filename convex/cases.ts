import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { score, type Ans } from "./scoring";
import { CONFIG } from "./config";

export const save = mutation({
  args: { owner: v.string(), kind: v.string(), ref: v.string(), senderId: v.string(), amount: v.number(), when: v.string(), app: v.string(), answers: v.array(v.string()), check: v.string() },
  handler: async (ctx, a) => {
    if (!/^\d{12}$/.test(a.ref)) throw new Error("Reference number must be 12 digits");
    const r = a.kind === "victim" ? { level: "victim", reasons: [] as string[] } : score(a.answers as Ans[], a.check === "found", a.amount);
    const data = { ...a, senderId: a.senderId.trim().toLowerCase(), level: r.level, reasons: r.reasons };
    const old = await ctx.db.query("cases").withIndex("by_owner_ref", (q) => q.eq("owner", a.owner).eq("ref", a.ref)).first();
    if (old) { await ctx.db.patch(old._id, data); return old._id; }
    return ctx.db.insert("cases", { ...data, steps: [], notes: "", demo: false });
  },
});
export const mine = query({
  args: { owner: v.string() },
  handler: (ctx, { owner }) => ctx.db.query("cases").withIndex("by_owner", (q) => q.eq("owner", owner)).order("desc").collect(),
});
export const update = mutation({
  args: { owner: v.string(), id: v.id("cases"), steps: v.optional(v.array(v.string())), notes: v.optional(v.string()), lock: v.optional(v.boolean()) },
  handler: async (ctx, { owner, id, lock, ...p }) => {
    const c = await ctx.db.get(id);
    if (c?.owner !== owner) throw new Error("Not your case");
    await ctx.db.patch(id, { ...p, ...(lock ? { lockedAt: Date.now() } : {}) });
  },
});
export const remove = mutation({
  args: { owner: v.string(), id: v.id("cases") },
  handler: async (ctx, { owner, id }) => {
    if ((await ctx.db.get(id))?.owner === owner) await ctx.db.delete(id);
  },
});
export const admin = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("cases").collect();
    const ids = new Map<string, Set<string>>();
    const reasons: Record<string, number> = {};
    for (const c of all) {
      if (!ids.has(c.senderId)) ids.set(c.senderId, new Set());
      ids.get(c.senderId)!.add(c.owner);
      for (const r of c.reasons) reasons[r] = (reasons[r] ?? 0) + 1;
    }
    return {
      total: all.length,
      reasons: Object.entries(reasons).sort((a, b) => b[1] - a[1]).slice(0, 5),
      repeated: [...ids].filter(([, s]) => s.size > 1).map(([id, s]) => ({ id: id.slice(0, 3) + "•••@" + (id.split("@")[1] ?? ""), users: s.size, alert: s.size >= CONFIG.patternUsers })),
    };
  },
});
export const reset = mutation({
  args: {},
  handler: async (ctx) => {
    for (const c of await ctx.db.query("cases").collect()) await ctx.db.delete(c._id);
    for (let i = 0; i < 30; i++) {
      // one earlier report of the demo ID, so two live users trigger the alert
      const senderId = i === 0 ? "refund.help@demopay" : i < 7 ? "quickcash@demopay" : `sender${i}@demopay`;
      await ctx.db.insert("cases", { owner: `seed${i}`, kind: "recipient", ref: String(100000000000 + i), senderId, amount: 500 + i * 100, when: "Demo", app: "DemoPay", answers: [], check: "unchecked", level: "some", reasons: [i % 2 ? "You were asked to return the money" : "Someone contacted you after the payment"], steps: [], notes: "", demo: true });
    }
  },
});
