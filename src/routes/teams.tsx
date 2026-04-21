import { createFileRoute } from "@tanstack/react-router";
import { TeamComparison } from "@/components/TeamComparison";
import { TEAMS } from "@/lib/teams";

export const Route = createFileRoute("/teams")({
  head: () => ({
    meta: [
      { title: "Teams — FIFA 2026 AI Predictor" },
      { name: "description", content: "Browse FIFA World Cup 2026 teams, rankings, recent form, and stats." },
      { property: "og:title", content: "Teams — FIFA 2026" },
      { property: "og:description", content: "FIFA World Cup 2026 teams and rankings." },
    ],
  }),
  component: TeamsPage,
});

function TeamsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8 py-10 space-y-10">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--neon)]">Roster</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold mt-1">Teams</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {TEAMS.map((t) => (
          <div key={t.code} className="glass rounded-2xl p-5 transition hover:-translate-y-1 hover:border-[var(--neon)]/40">
            <div className="flex items-start justify-between">
              <span className="text-4xl">{t.flag}</span>
              <span className="rounded-full bg-[var(--neon)]/15 text-[var(--neon)] px-2 py-0.5 text-xs font-bold">#{t.rank}</span>
            </div>
            <h3 className="mt-3 font-display font-bold">{t.name}</h3>
            <p className="text-xs text-muted-foreground">Rating {t.rating} · GF {t.goalsFor} · GA {t.goalsAgainst}</p>
            <div className="flex gap-1 mt-3">
              {t.form.map((r, i) => (
                <span key={i} className={`h-5 w-5 inline-flex items-center justify-center rounded text-[10px] font-bold ${
                  r === "W" ? "bg-[var(--neon)]/15 text-[var(--neon)]" :
                  r === "D" ? "bg-white/5 text-muted-foreground" :
                  "bg-destructive/15 text-destructive"
                }`}>{r}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <TeamComparison />
    </div>
  );
}
