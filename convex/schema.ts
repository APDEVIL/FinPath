import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
export default defineSchema({
  cases: defineTable({
    owner: v.string(), kind: v.string(), ref: v.string(), senderId: v.string(), amount: v.number(),
    when: v.string(), app: v.string(), answers: v.array(v.string()), check: v.string(),
    level: v.string(), reasons: v.array(v.string()), steps: v.array(v.string()),
    notes: v.string(), lockedAt: v.optional(v.number()), demo: v.boolean(),
  }).index("by_owner", ["owner"]).index("by_owner_ref", ["owner", "ref"]).index("by_sender", ["senderId"]),
});
