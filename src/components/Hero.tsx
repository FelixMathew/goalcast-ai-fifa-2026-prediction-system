import { ArrowRight, Sparkles } from "lucide-react";
import stadium from "@/assets/stadium-hero.jpg";
import { AnimatedBackground } from "./AnimatedBackground";

export function Hero() {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/5">
      <img
        src={stadium}
        alt="Stadium under floodlights"
        width={1920}
        height={1088}
        className="absolute inset-0 h-full w-full object-cover scale-110 blur-sm opacity-60"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[var(--background)]/85 via-[var(--background)]/60 to-[var(--background)]/95" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.30_0.14_265/0.4),transparent_60%)]" />
      <AnimatedBackground />

      <div className="relative px-6 py-20 md:px-16 md:py-32 max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--neon)]/30 bg-[var(--neon)]/10 px-3 py-1 text-xs font-medium text-[var(--neon)] backdrop-blur">
          <Sparkles className="h-3 w-3" /> AI-powered • Live for World Cup 2026
        </div>
        <h1 className="mt-6 font-display text-4xl md:text-6xl lg:text-7xl font-black leading-[1.05]">
          Predict <span className="gradient-text">FIFA World Cup 2026</span> matches with AI
        </h1>
        <p className="mt-5 max-w-xl text-base md:text-lg text-muted-foreground">
          Data-driven insights powered by historical match data, player performance metrics, and probabilistic models.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href="#predict"
            className="group inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[var(--neon)] to-[oklch(0.78_0.20_200)] px-6 py-3.5 font-display font-bold text-[var(--background)] shadow-[var(--shadow-neon)] transition hover:scale-105"
          >
            Predict Now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </a>
          <a href="#insights" className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3.5 font-medium backdrop-blur transition hover:bg-white/10">
            View Insights
          </a>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-4 max-w-md">
          <Stat value="48" label="Teams" />
          <Stat value="104" label="Matches" />
          <Stat value="92%" label="Accuracy" />
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-display text-2xl md:text-3xl font-black gradient-text">{value}</div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
