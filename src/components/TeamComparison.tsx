import { useState } from "react";
import { Radar, RadarChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import { TEAMS } from "@/lib/teams";

function FormBadge({ r }: { r: "W" | "L" | "D" }) {
  const styles = r === "W"
    ? "bg-[var(--neon)]/15 text-[var(--neon)] border-[var(--neon)]/30"
    : r === "D"
    ? "bg-white/5 text-muted-foreground border-white/10"
    : "bg-destructive/15 text-destructive border-destructive/30";
  return <span className={`inline-flex h-6 w-6 items-center justify-center rounded-md border text-xs font-bold ${styles}`}>{r}</span>;
}

function TeamCard({ code, side }: { code: string; side: "A" | "B" }) {
  const t = TEAMS.find((x) => x.code === code)!;
  return (
    <div className="glass rounded-2xl p-6 flex-1">
      <div className="flex items-center gap-3 mb-5">
        <span className="text-4xl">{t.flag}</span>
        <div>
          <h4 className="font-display font-bold text-lg">{t.name}</h4>
          <p className="text-xs text-muted-foreground">Squad rating {t.rating}/10</p>
        </div>
        <span className={`ml-auto rounded-full px-2.5 py-1 text-xs font-bold ${side === "A" ? "bg-[var(--neon)]/15 text-[var(--neon)]" : "bg-[var(--gold)]/15 text-[var(--gold)]"}`}>
          #{t.rank}
        </span>
      </div>

      <div className="space-y-3 text-sm">
        <Row label="FIFA Ranking" value={`#${t.rank}`} />
        <Row label="Goals Scored" value={t.goalsFor} />
        <Row label="Goals Conceded" value={t.goalsAgainst} />
        <Row label="Avg Player Rating" value={t.rating.toFixed(1)} />
        <div className="flex items-center justify-between pt-1">
          <span className="text-muted-foreground">Recent Form</span>
          <div className="flex gap-1">{t.form.map((r, i) => <FormBadge key={i} r={r} />)}</div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 pb-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-display font-bold">{value}</span>
    </div>
  );
}

export function TeamComparison() {
  const [a, setA] = useState("ARG");
  const [b, setB] = useState("FRA");
  const ta = TEAMS.find((t) => t.code === a)!;
  const tb = TEAMS.find((t) => t.code === b)!;

  const data = [
    { stat: "Attack", A: ta.goalsFor * 6, B: tb.goalsFor * 6 },
    { stat: "Defense", A: 100 - ta.goalsAgainst * 8, B: 100 - tb.goalsAgainst * 8 },
    { stat: "Form", A: ta.form.filter((r) => r === "W").length * 20, B: tb.form.filter((r) => r === "W").length * 20 },
    { stat: "Rating", A: ta.rating * 10, B: tb.rating * 10 },
    { stat: "Ranking", A: 100 - ta.rank * 3, B: 100 - tb.rank * 3 },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--neon)]">Head to Head</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold mt-1">Team Comparison</h2>
        </div>
        <div className="flex gap-2">
          <select value={a} onChange={(e) => setA(e.target.value)} className="glass rounded-xl px-3 py-2 text-sm cursor-pointer">
            {TEAMS.map((t) => <option key={t.code} value={t.code} className="bg-[var(--card)]">{t.flag} {t.name}</option>)}
          </select>
          <select value={b} onChange={(e) => setB(e.target.value)} className="glass rounded-xl px-3 py-2 text-sm cursor-pointer">
            {TEAMS.map((t) => <option key={t.code} value={t.code} className="bg-[var(--card)]">{t.flag} {t.name}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <TeamCard code={a} side="A" />
        <div className="glass rounded-2xl p-4 lg:p-6 flex flex-col">
          <h4 className="font-display font-bold mb-2 text-center">Performance Radar</h4>
          <div className="flex-1 min-h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data}>
                <PolarGrid stroke="oklch(1 0 0 / 0.1)" />
                <PolarAngleAxis dataKey="stat" tick={{ fill: "oklch(0.72 0.03 255)", fontSize: 11 }} />
                <PolarRadiusAxis tick={false} axisLine={false} />
                <Radar name={ta.name} dataKey="A" stroke="oklch(0.85 0.22 155)" fill="oklch(0.85 0.22 155)" fillOpacity={0.35} />
                <Radar name={tb.name} dataKey="B" stroke="oklch(0.84 0.16 92)" fill="oklch(0.84 0.16 92)" fillOpacity={0.30} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[var(--neon)]" /> {ta.name}</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[var(--gold)]" /> {tb.name}</span>
          </div>
        </div>
        <TeamCard code={b} side="B" />
      </div>
    </section>
  );
}
