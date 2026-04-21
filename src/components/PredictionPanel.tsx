import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Loader2, Trophy, Save, Check } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { TEAMS, predict, type Team } from "@/lib/teams";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";

function TeamSelect({
  label, value, onChange, exclude,
}: { label: string; value: string; onChange: (v: string) => void; exclude?: string }) {
  const team = TEAMS.find((t) => t.code === value);
  return (
    <div className="flex-1">
      <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-muted-foreground">{label}</label>
      <div className="glass relative flex items-center gap-3 rounded-2xl px-4 py-4 transition hover:border-[var(--neon)]/40">
        <span className="text-4xl leading-none">{team?.flag ?? "🏳️"}</span>
        <div className="flex-1">
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-transparent text-base font-semibold outline-none appearance-none cursor-pointer"
          >
            {TEAMS.filter((t) => t.code !== exclude).map((t) => (
              <option key={t.code} value={t.code} className="bg-[var(--card)]">{t.name}</option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">FIFA Rank #{team?.rank}</p>
        </div>
      </div>
    </div>
  );
}

function Dropdown({
  label, value, onChange, options,
}: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div>
      <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-muted-foreground">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="glass w-full cursor-pointer rounded-xl px-4 py-3 text-sm font-medium outline-none transition hover:border-[var(--neon)]/40"
      >
        {options.map((o) => <option key={o} value={o} className="bg-[var(--card)]">{o}</option>)}
      </select>
    </div>
  );
}

export function PredictionPanel() {
  const { user } = useAuth();
  const [a, setA] = useState("ARG");
  const [b, setB] = useState("FRA");
  const [stage, setStage] = useState("Group");
  const [venue, setVenue] = useState("Neutral");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof predict> | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const teamA = useMemo(() => TEAMS.find((t) => t.code === a)!, [a]);
  const teamB = useMemo(() => TEAMS.find((t) => t.code === b)!, [b]);

  const run = () => {
    setLoading(true);
    setResult(null);
    setSaved(false);
    setSaveError(null);
    setTimeout(() => {
      setResult(predict(teamA, teamB, stage, venue));
      setLoading(false);
    }, 1400);
  };

  const save = async () => {
    if (!user || !result) return;
    setSaving(true);
    setSaveError(null);
    const { error } = await supabase.from("predictions").insert({
      user_id: user.id,
      team_a: teamA.code,
      team_b: teamB.code,
      stage,
      venue,
      prob_a: result.teamA,
      prob_draw: result.draw,
      prob_b: result.teamB,
      predicted_winner: result.winner,
    });
    setSaving(false);
    if (error) setSaveError(error.message);
    else setSaved(true);
  };

  return (
    <div id="predict" className="glass-strong rounded-3xl p-6 md:p-10">
      <div className="mb-6 flex items-center gap-3">
        <Sparkles className="h-5 w-5 text-[var(--neon)]" />
        <h2 className="font-display text-2xl md:text-3xl font-bold">Match Prediction</h2>
      </div>

      <div className="flex flex-col md:flex-row items-stretch md:items-end gap-4">
        <TeamSelect label="Team A" value={a} onChange={setA} exclude={b} />
        <div className="flex md:flex-col items-center justify-center pb-2">
          <span className="font-display text-2xl font-black text-[var(--neon)]">VS</span>
        </div>
        <TeamSelect label="Team B" value={b} onChange={setB} exclude={a} />
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Dropdown label="Match Stage" value={stage} onChange={setStage} options={["Group", "Knockout", "Final"]} />
        <Dropdown label="Venue" value={venue} onChange={setVenue} options={["Home", "Away", "Neutral"]} />
        <div>
          <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-muted-foreground">Date (optional)</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="glass w-full rounded-xl px-4 py-3 text-sm outline-none transition hover:border-[var(--neon)]/40"
          />
        </div>
      </div>

      <button
        onClick={run}
        disabled={loading}
        className="mt-8 group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-[var(--neon)] to-[oklch(0.78_0.20_200)] px-6 py-4 font-display font-bold text-[var(--background)] shadow-[var(--shadow-neon)] transition hover:scale-[1.01] disabled:opacity-70"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2"><Loader2 className="h-5 w-5 animate-spin" /> Analyzing data…</span>
        ) : (
          <span className="flex items-center justify-center gap-2"><Sparkles className="h-5 w-5" /> Run Prediction</span>
        )}
      </button>

      <AnimatePresence>
        {result && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-8"
          >
            <ResultCard a={teamA} b={teamB} result={result} />

            <div className="mt-4">
              {user ? (
                <button
                  onClick={save}
                  disabled={saving || saved}
                  className={`w-full rounded-2xl border py-3 font-semibold transition flex items-center justify-center gap-2 ${
                    saved
                      ? "border-[var(--neon)]/40 bg-[var(--neon)]/15 text-[var(--neon)]"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  {saved ? <><Check className="h-4 w-4" /> Saved to your predictions</>
                    : saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
                    : <><Save className="h-4 w-4" /> Save prediction</>}
                </button>
              ) : (
                <Link to="/auth" className="block w-full rounded-2xl border border-[var(--neon)]/30 bg-[var(--neon)]/10 py-3 text-center font-semibold text-[var(--neon)] transition hover:bg-[var(--neon)]/20">
                  Sign in to save predictions →
                </Link>
              )}
              {saveError && <p className="mt-2 text-xs text-destructive text-center">{saveError}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ResultCard({ a, b, result }: { a: Team; b: Team; result: ReturnType<typeof predict> }) {
  const winner = result.winner === "A" ? a : result.winner === "B" ? b : null;

  return (
    <div className="glass rounded-2xl p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="font-display text-lg font-bold">Predicted Outcome</h3>
        {winner && (
          <div className="flex items-center gap-2 rounded-full bg-[var(--gold)]/10 px-3 py-1 text-xs font-semibold text-[var(--gold)]">
            <Trophy className="h-3.5 w-3.5" /> Predicted Winner: {winner.name}
          </div>
        )}
      </div>

      <div className="mb-8 grid grid-cols-3 items-center gap-4 text-center">
        <TeamPill team={a} highlight={result.winner === "A"} />
        <div className="font-display text-3xl font-black text-muted-foreground">VS</div>
        <TeamPill team={b} highlight={result.winner === "B"} />
      </div>

      <div className="space-y-4">
        <Bar label={a.name} value={result.teamA} color="neon" highlight={result.winner === "A"} />
        <Bar label="Draw"   value={result.draw}  color="muted" highlight={result.winner === "D"} />
        <Bar label={b.name} value={result.teamB} color="gold" highlight={result.winner === "B"} />
      </div>
    </div>
  );
}

function TeamPill({ team, highlight }: { team: Team; highlight: boolean }) {
  return (
    <div className={`flex flex-col items-center gap-2 rounded-2xl p-4 transition ${highlight ? "bg-[var(--neon)]/10 ring-1 ring-[var(--neon)]/40 animate-pulse-glow" : ""}`}>
      <span className="text-5xl">{team.flag}</span>
      <span className="font-display font-bold">{team.name}</span>
      <span className="text-xs text-muted-foreground">Rank #{team.rank}</span>
    </div>
  );
}

function Bar({ label, value, color, highlight }: { label: string; value: number; color: "neon" | "gold" | "muted"; highlight: boolean }) {
  const bg = color === "neon"
    ? "linear-gradient(90deg, var(--neon), oklch(0.78 0.20 200))"
    : color === "gold"
    ? "linear-gradient(90deg, var(--gold), oklch(0.76 0.16 70))"
    : "linear-gradient(90deg, oklch(0.5 0.04 265), oklch(0.65 0.04 265))";

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className={`font-medium ${highlight ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
        <span className="font-display font-bold tabular-nums">{value.toFixed(1)}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full animate-bar"
          style={{
            width: `${value}%`,
            background: bg,
            boxShadow: highlight ? "0 0 18px oklch(0.85 0.22 155 / 0.6)" : "none",
          }}
        />
      </div>
    </div>
  );
}
