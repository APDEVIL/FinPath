"use client";
import { useEffect, useRef } from "react";
import { useMutation } from "convex/react";
import gsap from "gsap";
import { api } from "../../convex/_generated/api";
import type { Doc } from "../../convex/_generated/dataModel";
import { CONFIG } from "../../convex/config";
import { levels, steps, questions } from "~/i18n";
import { Button } from "./ui/button";

const track = ["Evidence saved", "Bank contacted", "Complaint number received", "Reported on 1930 or portal", "Bank reply received", "Account status checked"];
const status = (s: string[]) => s.includes(track[5]!) ? "Resolved" : s.includes(track[4]!) ? "Waiting for response" : s.includes(track[3]!) ? "Reported" : s.includes(track[1]!) ? "Bank contacted" : s.includes(track[0]!) ? "Evidence collected" : "New";

export function Case({ c, owner }: { c: Doc<"cases">; owner: string }) {
  const update = useMutation(api.cases.update);
  const remove = useMutation(api.cases.remove);
  const first = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.fromTo(first.current, { scale: 0.94 }, { scale: 1, duration: 0.9, ease: "elastic.out(1,0.4)" });
    return () => { tween.revert(); };
  }, [c._id]);
  const list = c.kind === "victim" ? steps.victim : c.answers[6] === "yes" ? steps.acted : steps.recipient;
  const pack = [`Pause evidence summary (demo data)`, `Reference: ${c.ref}`, `${c.kind === "victim" ? "Receiver" : "Sender"}: ${c.senderId}`, `Amount: ₹${c.amount}`, `When: ${c.when || "not given"} (${c.app || "app not given"})`, `Result: ${levels[c.level]}`, ...c.reasons.map((r) => `- ${r}`), ...c.answers.map((a, i) => `${questions[i]} ${a}`), `Official check (reported by you): ${c.check}`, `Done: ${c.steps.join(", ") || "none yet"}`, `Notes: ${c.notes || "none"}`, c.lockedAt ? `Locked: ${new Date(c.lockedAt).toLocaleString("en-IN")}` : ""].join("\n");
  const bank = c.kind === "victim"
    ? `I sent ₹${c.amount} to ${c.senderId} (ref ${c.ref}) and suspect a scam. Please record my complaint, tell me the next steps and share a complaint number.`
    : `I received ₹${c.amount} from ${c.senderId} (ref ${c.ref}) that I don’t recognise. Please tell me your process for wrongly credited money and share a complaint number.`;
  const copy = (text: string) => void navigator.clipboard?.writeText(text);
  const lock = () => update({ owner, id: c._id, lock: true });

  return (
    <article className="space-y-5">
      <h2 className="text-2xl font-bold">{levels[c.level]}</h2>
      {c.reasons.length > 0 && <ul className="list-disc pl-5">{c.reasons.map((r) => <li key={r}>{r}</li>)}</ul>}
      {c.level === "none" && <p>Genuine mistakes happen too. Ask your bank to handle the return.</p>}
      <ol className="space-y-2">{list.map((s, i) => (
        <li key={s} ref={i === 0 ? first : undefined} className={`rounded-2xl p-4 ${i === 0 ? "bg-accent font-bold text-[#2b1208]" : "bg-card shadow-soft"}`}>{i === 0 && "Do this first: "}{i + 1}. {s}</li>
      ))}</ol>
      <p className="text-sm text-muted">Pause can’t see bank or police records. This is guidance, not legal advice. Rules vary by bank and case. Last checked: {CONFIG.lastChecked}.</p>
      <section>
        <h3 className="font-bold">Case tracker: {status(c.steps)}</h3>
        {track.map((s) => (
          <label key={s} className="flex gap-2 py-1"><input type="checkbox" className="!w-auto" checked={c.steps.includes(s)} onChange={() => update({ owner, id: c._id, steps: c.steps.includes(s) ? c.steps.filter((x) => x !== s) : [...c.steps, s] })} />{s}</label>
        ))}
        {c.steps.includes(track[1]!) && !c.steps.includes(track[4]!) && <p className="text-sm text-accent">Demo reminder: it’s been 24 hours since you contacted your bank. Follow up?</p>}
        <textarea key={c._id} rows={3} defaultValue={c.notes} placeholder="Call notes, messages, dates, complaint numbers" onBlur={(e) => update({ owner, id: c._id, notes: e.target.value })} />
      </section>
      <pre id="pack" className="whitespace-pre-wrap rounded-2xl bg-card p-4 text-sm">{pack}</pre>
      <div className="flex flex-wrap gap-3">
        <Button onClick={async () => { await lock(); window.print(); }}>Save as PDF</Button>
        <Button variant="outline" onClick={() => { copy(pack); void lock(); }}>Copy summary</Button>
        <Button variant="outline" onClick={() => copy(bank)}>Copy bank message</Button>
        <Button variant="outline" onClick={() => confirm("Delete this case?") && remove({ owner, id: c._id })}>Delete case</Button>
      </div>
    </article>
  );
}
