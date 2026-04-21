import { createFileRoute } from "@tanstack/react-router";
import { PredictionPanel } from "@/components/PredictionPanel";

export const Route = createFileRoute("/predictions")({
  head: () => ({
    meta: [
      { title: "Predictions — FIFA 2026 AI Predictor" },
      { name: "description", content: "Run AI-powered match predictions for the FIFA World Cup 2026." },
      { property: "og:title", content: "AI Match Predictions" },
      { property: "og:description", content: "Run AI-powered match predictions for FIFA 2026." },
    ],
  }),
  component: () => (
    <div className="mx-auto max-w-5xl px-4 md:px-8 py-10">
      <PredictionPanel />
    </div>
  ),
});
