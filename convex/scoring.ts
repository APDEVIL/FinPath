import { CONFIG } from "./config";
export type Ans = "yes" | "no" | "unsure";
export function score(a: Ans[], found: boolean, amount: number) {
  const w = CONFIG.weights;
  const rules: [boolean, number, string][] = [
    [a[0] === "no", w.unknown, "You don’t know the sender or expect this money"],
    [a[1] === "yes", w.contacted, "Someone contacted you after the payment"],
    [a[2] === "yes", w.askedReturn, "You were asked to return the money"],
    [a[3] === "yes", w.otherAccount, "You were asked to send it to a different account or ID"],
    [a[4] === "yes", w.pressure, "You were pressured, threatened or rushed"],
    [a[5] === "yes", w.many, "Money has come from several unknown senders"],
    [found, w.found, "You reported that the official check found this ID"],
    [amount >= 1000 && amount % 1000 === 0, w.amount, "The amount is a round figure"],
  ];
  const hit = rules.filter((r) => r[0]);
  const total = hit.reduce((s, r) => s + r[1], 0);
  const unsure = a.filter((x) => x === "unsure").length >= 3;
  const level = total >= CONFIG.levels.warn ? "warn" : total >= CONFIG.levels.some ? "some" : unsure ? "unknown" : "none";
  return { total, level, reasons: hit.map((r) => r[2]) };
}
