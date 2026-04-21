import { createFileRoute } from "@tanstack/react-router";
import { UpcomingMatches } from "@/components/UpcomingMatches";

export const Route = createFileRoute("/matches")({
  head: () => ({
    meta: [
      { title: "Matches — FIFA 2026 AI Predictor" },
      { name: "description", content: "Browse upcoming FIFA World Cup 2026 fixtures and run AI predictions." },
      { property: "og:title", content: "Matches — FIFA 2026 AI Predictor" },
      { property: "og:description", content: "Upcoming FIFA World Cup 2026 fixtures." },
    ],
  }),
  component: () => (
    <div className="mx-auto max-w-7xl px-4 md:px-8 py-10">
      <UpcomingMatches />
    </div>
  ),
});
