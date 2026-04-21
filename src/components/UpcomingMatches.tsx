import { Calendar, Zap } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { TEAMS, UPCOMING } from "@/lib/teams";

export function UpcomingMatches() {
  return (
    <section className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--neon)]">Fixtures</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold mt-1">Upcoming Matches</h2>
        </div>
        <Link to="/matches" className="text-sm text-muted-foreground hover:text-[var(--neon)] transition">View all →</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {UPCOMING.map((m, i) => {
          const a = TEAMS.find((t) => t.code === m.a)!;
          const b = TEAMS.find((t) => t.code === m.b)!;
          return (
            <div key={i} className="glass group relative overflow-hidden rounded-2xl p-5 transition hover:-translate-y-1 hover:border-[var(--neon)]/40">
              <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[var(--neon)]/10 blur-3xl opacity-0 group-hover:opacity-100 transition" />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="rounded-full bg-white/5 px-2.5 py-1">{m.stage}</span>
                <span className="flex items-center gap-1.5"><Calendar className="h-3 w-3" /> {m.date}</span>
              </div>

              <div className="my-5 flex items-center justify-between">
                <div className="flex flex-col items-center gap-1.5 flex-1">
                  <span className="text-4xl">{a.flag}</span>
                  <span className="text-sm font-semibold">{a.name}</span>
                </div>
                <div className="flex flex-col items-center px-2">
                  <span className="font-display text-xs font-bold text-[var(--neon)]">{m.time}</span>
                  <span className="text-[10px] text-muted-foreground">VS</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 flex-1">
                  <span className="text-4xl">{b.flag}</span>
                  <span className="text-sm font-semibold">{b.name}</span>
                </div>
              </div>

              <Link
                to="/predictions"
                className="flex items-center justify-center gap-2 w-full rounded-xl border border-[var(--neon)]/30 bg-[var(--neon)]/5 py-2.5 text-sm font-semibold text-[var(--neon)] transition hover:bg-[var(--neon)]/15"
              >
                <Zap className="h-4 w-4" /> Predict
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
