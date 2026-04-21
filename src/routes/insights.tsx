import { createFileRoute } from "@tanstack/react-router";
import { InsightsDashboard } from "@/components/InsightsDashboard";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Insights — FIFA 2026 AI Predictor" },
      { name: "description", content: "Interactive analytics: win probability trends, goal distribution, and head-to-head stats." },
      { property: "og:title", content: "Insights Dashboard" },
      { property: "og:description", content: "Interactive analytics for FIFA 2026 predictions." },
    ],
  }),
  component: () => (
    <div className="mx-auto max-w-7xl px-4 md:px-8 py-10">
      <InsightsDashboard />
    </div>
  ),
});
