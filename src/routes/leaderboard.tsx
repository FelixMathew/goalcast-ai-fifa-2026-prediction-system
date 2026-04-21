import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Crown, Trophy, Medal, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/leaderboard")({
  head: () => ({
    meta: [
      { title: "Leaderboard — FIFA 2026 AI Predictor" },
      { name: "description", content: "See the top predictors ranked by accuracy on the FIFA 2026 leaderboard." },
      { property: "og:title", content: "Leaderboard — FIFA 2026 AI Predictor" },
      { property: "og:description", content: "Top predictors ranked by accuracy." },
    ],
  }),
  component: LeaderboardPage,
});

type Row = {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  total_predictions: number;
  resolved_predictions: number;
  correct_predictions: number;
  accuracy_pct: number;
};

function LeaderboardPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("leaderboard")
        .select("*")
        .order("accuracy_pct", { ascending: false })
        .order("correct_predictions", { ascending: false })
        .limit(100);
      setRows((data as Row[]) ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 md:px-8 py-10 space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--neon)]">Compete</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold mt-1 flex items-center gap-3">
          <Crown className="h-8 w-8 text-[var(--gold)]" /> Leaderboard
        </h1>
        <p className="text-sm text-muted-foreground mt-2">Ranked by prediction accuracy across resolved matches.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : rows.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <Trophy className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
          <h3 className="font-display font-bold">No rankings yet</h3>
          <p className="text-sm text-muted-foreground">Be the first to save predictions and claim the top spot.</p>
        </div>
      ) : (
        <div className="glass-strong rounded-3xl overflow-hidden">
          <div className="grid grid-cols-[40px_1fr_80px_80px_100px] gap-3 px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground border-b border-white/5">
            <span>#</span>
            <span>Predictor</span>
            <span className="text-right">Total</span>
            <span className="text-right">Correct</span>
            <span className="text-right">Accuracy</span>
          </div>
          {rows.map((r, i) => (
            <div
              key={r.user_id}
              className={`grid grid-cols-[40px_1fr_80px_80px_100px] gap-3 items-center px-5 py-4 border-b border-white/5 last:border-0 transition hover:bg-white/[0.03] ${
                i < 3 ? "bg-gradient-to-r from-[var(--neon)]/5 to-transparent" : ""
              }`}
            >
              <RankBadge rank={i + 1} />
              <div className="flex items-center gap-3 min-w-0">
                <Avatar name={r.display_name} url={r.avatar_url} />
                <span className="font-semibold truncate">{r.display_name}</span>
              </div>
              <span className="text-right text-sm tabular-nums text-muted-foreground">{r.total_predictions}</span>
              <span className="text-right text-sm tabular-nums">{r.correct_predictions}</span>
              <span className="text-right font-display font-bold tabular-nums gradient-text">{r.accuracy_pct}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Medal className="h-5 w-5 text-[var(--gold)]" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-zinc-300" />;
  if (rank === 3) return <Medal className="h-5 w-5 text-amber-700" />;
  return <span className="text-sm text-muted-foreground tabular-nums">{rank}</span>;
}

function Avatar({ name, url }: { name: string; url: string | null }) {
  if (url) return <img src={url} alt={name} className="h-8 w-8 rounded-full object-cover" />;
  const initials = name.slice(0, 2).toUpperCase();
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[var(--neon)] to-[oklch(0.78_0.20_200)] text-[11px] font-bold text-[var(--background)]">
      {initials}
    </span>
  );
}
