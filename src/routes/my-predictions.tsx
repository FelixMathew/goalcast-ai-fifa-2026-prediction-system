import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trash2, Trophy, Loader2, ListChecks } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";
import { TEAMS } from "@/lib/teams";

export const Route = createFileRoute("/my-predictions")({
  head: () => ({
    meta: [
      { title: "My Predictions — FIFA 2026 AI Predictor" },
      { name: "description", content: "Track your saved match predictions and accuracy." },
    ],
  }),
  component: MyPredictionsPage,
});

type Prediction = {
  id: string;
  team_a: string;
  team_b: string;
  stage: string;
  venue: string;
  prob_a: number;
  prob_draw: number;
  prob_b: number;
  predicted_winner: "A" | "B" | "D";
  actual_winner: "A" | "B" | "D" | null;
  is_correct: boolean | null;
  created_at: string;
};

function flag(code: string) { return TEAMS.find((t) => t.code === code)?.flag ?? "🏳️"; }
function name(code: string) { return TEAMS.find((t) => t.code === code)?.name ?? code; }

function MyPredictionsPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) navigate({ to: "/auth" });
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("predictions")
        .select("*")
        .order("created_at", { ascending: false });
      setItems((data as Prediction[]) ?? []);
      setLoading(false);
    })();
  }, [user]);

  const remove = async (id: string) => {
    await supabase.from("predictions").delete().eq("id", id);
    setItems((prev) => prev.filter((p) => p.id !== id));
  };

  const stats = {
    total: items.length,
    resolved: items.filter((i) => i.actual_winner).length,
    correct: items.filter((i) => i.is_correct).length,
  };
  const accuracy = stats.resolved ? Math.round((stats.correct / stats.resolved) * 1000) / 10 : 0;

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 md:px-8 py-10 space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--neon)]">Your account</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold mt-1">My Predictions</h1>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Stat label="Saved" value={stats.total} />
        <Stat label="Resolved" value={stats.resolved} />
        <Stat label="Accuracy" value={`${accuracy}%`} accent />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <ListChecks className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <h3 className="font-display font-bold">No predictions yet</h3>
          <p className="text-sm text-muted-foreground mb-5">Run your first prediction and save it here.</p>
          <Link to="/predictions" className="inline-flex items-center gap-2 rounded-xl bg-[var(--neon)] px-5 py-2.5 text-sm font-bold text-[var(--background)]">
            Make a prediction
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((p) => {
            const winnerLabel = p.predicted_winner === "A" ? name(p.team_a)
              : p.predicted_winner === "B" ? name(p.team_b) : "Draw";
            return (
              <div key={p.id} className="glass rounded-2xl p-4 md:p-5 flex items-center gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-3xl">{flag(p.team_a)}</span>
                    <span className="font-display font-bold text-sm text-muted-foreground">VS</span>
                    <span className="text-3xl">{flag(p.team_b)}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{name(p.team_a)} vs {name(p.team_b)}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.stage} · {p.venue} · {new Date(p.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="hidden md:flex items-center gap-2 rounded-full bg-[var(--gold)]/10 px-3 py-1 text-xs font-semibold text-[var(--gold)] shrink-0">
                  <Trophy className="h-3.5 w-3.5" /> {winnerLabel}
                </div>

                <div className="flex items-center gap-2 text-xs shrink-0">
                  <span className="px-2 py-1 rounded bg-[var(--neon)]/10 text-[var(--neon)] tabular-nums">{Number(p.prob_a).toFixed(0)}%</span>
                  <span className="px-2 py-1 rounded bg-white/5 tabular-nums">{Number(p.prob_draw).toFixed(0)}%</span>
                  <span className="px-2 py-1 rounded bg-[var(--gold)]/10 text-[var(--gold)] tabular-nums">{Number(p.prob_b).toFixed(0)}%</span>
                </div>

                {p.is_correct === true && <Badge tone="win">Correct</Badge>}
                {p.is_correct === false && <Badge tone="loss">Missed</Badge>}

                <button
                  onClick={() => remove(p.id)}
                  aria-label="Delete"
                  className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number | string; accent?: boolean }) {
  return (
    <div className="glass rounded-2xl p-5">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`mt-1 font-display text-3xl font-black ${accent ? "gradient-text" : ""}`}>{value}</p>
    </div>
  );
}

function Badge({ tone, children }: { tone: "win" | "loss"; children: React.ReactNode }) {
  const cls = tone === "win"
    ? "bg-[var(--neon)]/15 text-[var(--neon)]"
    : "bg-destructive/15 text-destructive";
  return <span className={`hidden md:inline rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${cls}`}>{children}</span>;
}
