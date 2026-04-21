import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/Hero";
import { PredictionPanel } from "@/components/PredictionPanel";
import { TeamComparison } from "@/components/TeamComparison";
import { InsightsDashboard } from "@/components/InsightsDashboard";
import { UpcomingMatches } from "@/components/UpcomingMatches";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8 py-6 md:py-10 space-y-16 md:space-y-24">
      <Hero />
      <PredictionPanel />
      <TeamComparison />
      <section id="insights"><InsightsDashboard /></section>
      <UpcomingMatches />
    </div>
  );
}
