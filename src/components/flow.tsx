"use client";
import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { questions, dict, type Lang } from "~/i18n";
import { CONFIG } from "../../convex/config";
import { readScreenshot } from "~/lib/ocr";
import { Button } from "./ui/button";

export function Flow({ owner, kind, lang, done }: { owner: string; kind: "recipient" | "victim"; lang: Lang; done: () => void }) {
  const save = useMutation(api.cases.save);
  const t = dict[lang];
  const [f, setF] = useState({ ref: "", senderId: "", amount: "", when: "", app: "" });
  const [page, setPage] = useState<"capture" | "ask" | "check">("capture");
  const [answers, setAnswers] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [msg, setMsg] = useState("");
  const valid = /^\d{12}$/.test(f.ref) && f.senderId.includes("@") && Number(f.amount) > 0;

  async function read(file?: File) {
    if (!file) return;
    setMsg("Reading on your device…");
    try {
      const r = await readScreenshot(file, kind);
      setF(r);
      const missing = [!r.ref && "reference number", !r.senderId && "UPI ID", !r.amount && "amount"].filter(Boolean);
      setMsg(`${missing.length ? `Couldn’t read the ${missing.join(", ")}. Please type it. ` : "Please check each value. "}Some apps hide part of the UPI ID; enter the visible part, such as ab12@bank.`);
    } catch (e) { console.error(e); setMsg("Couldn’t read it. Check your connection, or type the details below."); }
  }
  const finish = async (a: string[], check: string) => {
    try { await save({ owner, kind, ...f, amount: Number(f.amount), answers: a, check }); done(); }
    catch { setMsg("Couldn’t save. Check your connection and try again."); }
  };

  if (page === "ask") return (
    <div className="space-y-4">
      <p className="text-muted">Question {answers.length + 1} of {questions.length}</p>
      <h2 className="text-2xl font-bold">{questions[answers.length]}</h2>
      <div className="flex gap-3">{(["yes", "no", "unsure"] as const).map((x) => (
        <Button key={x} variant="outline" onClick={() => { const next = [...answers, x]; setAnswers(next); if (next.length === questions.length) setPage("check"); }}>{t[x]}</Button>
      ))}</div>
    </div>
  );
  if (page === "check") return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Check the official suspect list</h2>
      <p>On the portal, open Report and Check Suspect, then Check Suspect. Paste the ID, then tell us the result.</p>
      <Button onClick={() => { void navigator.clipboard?.writeText(f.senderId); window.open(CONFIG.portal, "_blank", "noopener"); }}>Copy ID and open portal</Button>
      <div className="flex flex-wrap gap-3">{[["found", "Found"], ["notfound", "Not found"], ["unchecked", "Couldn’t check"]].map(([k, label]) => (
        <Button key={k} variant="outline" onClick={() => finish(answers, k!)}>{label}</Button>
      ))}</div>
      <p role="status">{msg}</p>
    </div>
  );
  return (
    <div className="space-y-3">
      <h2 className="text-2xl font-bold">Payment details</h2>
      <label className="flex gap-2 text-sm"><input type="checkbox" className="!w-auto" checked={consent} onChange={(e) => setConsent(e.target.checked)} />Read my screenshot on this device. The image is not uploaded or stored; the details I confirm are saved.</label>
      <input type="file" accept="image/*" disabled={!consent} onChange={(e) => read(e.target.files?.[0])} />
      <p role="status" className="text-sm text-muted">{msg}</p>
      {([["ref", "12-digit UPI reference number"], ["senderId", kind === "victim" ? "Receiver UPI ID" : "Sender UPI ID"], ["amount", "Amount in rupees"], ["when", "Date and time"], ["app", "App name"]] as const).map(([k, label]) => (
        <label key={k} className="block text-sm">{label}<input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></label>
      ))}
      {f.ref && !/^\d{12}$/.test(f.ref) && <p className="text-accent">The reference number should be 12 digits. Please check it.</p>}
      <Button disabled={!valid} onClick={() => (kind === "victim" ? finish([], "unchecked") : setPage("ask"))}>Continue</Button>
    </div>
  );
}