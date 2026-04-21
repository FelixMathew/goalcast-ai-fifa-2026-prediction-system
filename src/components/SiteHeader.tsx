import { Link, useNavigate } from "@tanstack/react-router";
import { Trophy, User, LogOut, ListChecks, Crown } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useState, useRef, useEffect } from "react";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/matches", label: "Matches" },
  { to: "/predictions", label: "Predictions" },
  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/insights", label: "Insights" },
  { to: "/teams", label: "Teams" },
] as const;

export function SiteHeader() {
  const { user, profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const initials = (profile?.display_name || user?.email || "?").slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="glass-strong border-b border-white/5">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--neon)] to-[oklch(0.78_0.20_200)] shadow-[var(--shadow-neon)] transition-transform group-hover:scale-110">
              <Trophy className="h-5 w-5 text-[var(--background)]" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-display text-sm font-bold tracking-tight">FIFA 2026</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">AI Predictor</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="relative px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground neon-text" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          {user ? (
            <div className="relative" ref={ref}>
              <button
                onClick={() => setOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 pl-1 pr-3 py-1 transition hover:border-[var(--neon)]/50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[var(--neon)] to-[oklch(0.78_0.20_200)] text-[11px] font-bold text-[var(--background)]">
                  {initials}
                </span>
                <span className="hidden sm:inline text-sm font-medium max-w-[120px] truncate">
                  {profile?.display_name ?? user.email}
                </span>
              </button>
              {open && (
                <div className="absolute right-0 mt-2 w-56 glass-strong rounded-2xl p-2 shadow-[var(--shadow-elegant)]">
                  <div className="px-3 py-2 border-b border-white/5 mb-1">
                    <p className="text-sm font-semibold truncate">{profile?.display_name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <Link to="/my-predictions" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-white/5">
                    <ListChecks className="h-4 w-4" /> My Predictions
                  </Link>
                  <Link to="/leaderboard" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-white/5">
                    <Crown className="h-4 w-4" /> Leaderboard
                  </Link>
                  <button
                    onClick={async () => { setOpen(false); await signOut(); navigate({ to: "/" }); }}
                    className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-destructive/10 text-destructive"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/auth"
              className="flex items-center gap-2 rounded-full border border-[var(--neon)]/30 bg-[var(--neon)]/10 px-4 py-2 text-sm font-semibold text-[var(--neon)] transition hover:bg-[var(--neon)]/20"
            >
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
