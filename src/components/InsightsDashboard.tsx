import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from "recharts";

const trendData = Array.from({ length: 10 }, (_, i) => ({
  match: `M${i + 1}`,
  Argentina: 45 + Math.sin(i * 0.6) * 10 + i * 1.2,
  France: 42 + Math.cos(i * 0.5) * 8 + i * 1.0,
}));

const goalsData = [
  { goals: "0", count: 4 },
  { goals: "1", count: 11 },
  { goals: "2", count: 18 },
  { goals: "3", count: 14 },
  { goals: "4", count: 7 },
  { goals: "5+", count: 3 },
];

const h2h = [
  { year: "2018", winA: 2, draw: 1, winB: 1 },
  { year: "2020", winA: 3, draw: 0, winB: 2 },
  { year: "2022", winA: 1, draw: 2, winB: 1 },
  { year: "2024", winA: 4, draw: 1, winB: 2 },
];

const tooltipStyle = {
  background: "oklch(0.18 0.05 265)",
  border: "1px solid oklch(1 0 0 / 0.1)",
  borderRadius: 12,
  fontSize: 12,
};

export function InsightsDashboard() {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--neon)]">Analytics</p>
        <h2 className="font-display text-3xl md:text-4xl font-bold mt-1">Insights Dashboard</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-5 lg:col-span-2">
          <h3 className="font-display font-bold mb-4">Win Probability Trend</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="gA" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.85 0.22 155)" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="oklch(0.85 0.22 155)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.84 0.16 92)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="oklch(0.84 0.16 92)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" />
                <XAxis dataKey="match" stroke="oklch(0.72 0.03 255)" fontSize={11} />
                <YAxis stroke="oklch(0.72 0.03 255)" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="Argentina" stroke="oklch(0.85 0.22 155)" strokeWidth={2} fill="url(#gA)" />
                <Area type="monotone" dataKey="France" stroke="oklch(0.84 0.16 92)" strokeWidth={2} fill="url(#gB)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-5">
          <h3 className="font-display font-bold mb-4">Goal Distribution</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={goalsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" />
                <XAxis dataKey="goals" stroke="oklch(0.72 0.03 255)" fontSize={11} />
                <YAxis stroke="oklch(0.72 0.03 255)" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "oklch(1 0 0 / 0.04)" }} />
                <Bar dataKey="count" fill="oklch(0.85 0.22 155)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-5 lg:col-span-3">
          <h3 className="font-display font-bold mb-4">Head-to-Head History</h3>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={h2h}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.06)" />
                <XAxis dataKey="year" stroke="oklch(0.72 0.03 255)" fontSize={11} />
                <YAxis stroke="oklch(0.72 0.03 255)" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="winA" stroke="oklch(0.85 0.22 155)" strokeWidth={2.5} dot={{ r: 4 }} name="Wins A" />
                <Line type="monotone" dataKey="draw" stroke="oklch(0.72 0.03 255)" strokeWidth={2} dot={{ r: 3 }} name="Draws" />
                <Line type="monotone" dataKey="winB" stroke="oklch(0.84 0.16 92)" strokeWidth={2.5} dot={{ r: 4 }} name="Wins B" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
