"use client";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, Lock, Home, BarChart3, FolderOpen, Moon } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { dict, held, letter, levels, type Lang } from "~/i18n";
import { CONFIG } from "../../convex/config";
import { Button } from "./ui/button";
import { Flow } from "./flow";
import { Case } from "./case";

type View = "home" | "recipient" | "victim" | "held" | "case" | "admin";
const newId = () => crypto.randomUUID();

export default function App() {
  const [owner, setOwner] = useState(() => localStorage.getItem("owner") ?? newId());
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");
  const [lang, setLang] = useState<Lang>("en");
  const [view, setView] = useState<View>("home");
  const [pick, setPick] = useState("");
  const [sim, setSim] = useState(false);
  const cases = useQuery(api.cases.mine, { owner }) ?? [];
  const stats = useQuery(api.cases.admin);
  const reset = useMutation(api.cases.reset);
  const t = dict[lang];
  const current = cases.find((c) => c._id === pick) ?? cases[0];
  useEffect(() => { localStorage.setItem("owner", owner); }, [owner]);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); localStorage.setItem("theme", dark ? "dark" : "light"); }, [dark]);

  return (
    <div className="mx-auto my-0 grid min-h-screen max-w-6xl bg-surface md:my-4 md:grid-cols-[72px_1fr_320px] md:overflow-hidden md:rounded-3xl">
      <nav className="flex justify-around gap-6 p-4 md:flex-col md:justify-start md:items-center">
        {([["home", Home, "Start"], ["case", FolderOpen, "My case"], ["held", Lock, "Account on hold"], ["admin", BarChart3, "Demo admin"]] as const).map(([v, Icon, label]) => (
          <button key={v} aria-label={label} title={label} onClick={() => setView(v)} className={view === v ? "text-accent" : "text-primary dark:text-muted"}><Icon /></button>
        ))}
        <button aria-label="Toggle dark theme" onClick={() => setDark(!dark)}><Moon /></button>
      </nav>
      <main className="p-6 md:p-10">
        <header className="mb-8 flex justify-between"><b className="text-xl">Pause</b>
          <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as Lang)} className="rounded-lg bg-card p-2"><option value="en">English</option><option value="hi">हिन्दी</option><option value="kn">ಕನ್ನಡ</option></select>
        </header>
        <AnimatePresence mode="wait">
          <motion.div key={view} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            {view === "home" && (
              <div className="space-y-4">
                <h1 className="max-w-lg text-4xl font-bold leading-tight">{t.title}</h1>
                <p className="text-muted">{t.sub}</p>
                {([["recipient", ArrowDownLeft], ["victim", ArrowUpRight], ["held", Lock]] as const).map(([v, Icon]) => (
                  <Button key={v} variant={v === "recipient" ? "default" : "outline"} className="flex w-full items-center gap-3 py-5 text-left text-base" onClick={() => setView(v)}><Icon />{t[v]}</Button>
                ))}
              </div>
            )}
            {(view === "recipient" || view === "victim") && <Flow key={view} owner={owner} kind={view} lang={lang} done={() => { setPick(""); setView("case"); }} />}
            {view === "case" && (current ? <Case c={current} owner={owner} /> : <p>No case yet. Start from the home screen.</p>)}
            {view === "held" && (
              <div className="space-y-3">
                <h2 className="text-2xl font-bold">{t.held}</h2>
                <ol className="list-decimal space-y-2 pl-5">{held.map((h) => <li key={h}>{h}</li>)}</ol>
                <textarea rows={12} defaultValue={letter} aria-label="Letter to your bank" />
                <p className="text-sm text-muted">This is guidance, not legal advice. Rules vary by bank and case. Pause can’t verify your account. Last checked: {CONFIG.lastChecked}.</p>
              </div>
            )}
            {view === "admin" && stats && (
              <div className="space-y-3">
                <h2 className="text-2xl font-bold">Demo admin, {stats.total} cases</h2>
                <p className="text-muted">Simulated data. Real bank or police integration would need approvals.</p>
                {stats.repeated.map((r) => <p key={r.id} className={`rounded-xl p-3 ${r.alert ? "bg-accent text-[#2b1208]" : "bg-card"}`}>{r.alert && "Pattern alert: "}{r.id} reported by {r.users} users</p>)}
                <h3 className="font-bold">Common reasons</h3>
                {stats.reasons.map(([r, n]) => <p key={r}>{r}: {n}</p>)}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
      <aside className="space-y-4 bg-side p-6">
        <span className="text-xs text-muted">Demo data</span>
        <div className="rounded-2xl bg-accent p-5 text-[#2b1208] shadow-soft"><Lock /><p className="mt-6 font-bold">{t.pin}</p></div>
        <h3 className="font-bold">Your cases</h3>
        {cases.map((c) => (
          <button key={c._id} onClick={() => { setPick(c._id); setView("case"); }} className="block w-full rounded-xl bg-card p-3 text-left shadow-soft"><b>₹{c.amount}</b><span className="block text-sm text-muted">{levels[c.level]}</span></button>
        ))}
        <h3 className="font-bold">Simulator</h3>
        <Button className="w-full" onClick={() => setSim(true)}>Fake incoming payment</Button>
        {sim && <p className="rounded-xl bg-card p-3 text-sm">₹15,000 from refund.help@demopay, ref 412345678901.<br />“Sent by mistake, please return it to this other number.”</p>}
        <Button variant="outline" className="w-full" onClick={() => { setOwner(newId()); setPick(""); setView("home"); }}>Switch to a new demo user</Button>
        <Button variant="outline" className="w-full" onClick={() => confirm("Delete all cases and reload demo data?") && reset()}>Reset demo data</Button>
      </aside>
    </div>
  );
}
