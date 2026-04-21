export type Team = {
  code: string; // ISO
  name: string;
  flag: string; // emoji
  rank: number;
  form: ("W" | "L" | "D")[];
  goalsFor: number;
  goalsAgainst: number;
  rating: number;
};

export const TEAMS: Team[] = [
  { code: "ARG", name: "Argentina", flag: "🇦🇷", rank: 1, form: ["W","W","D","W","W"], goalsFor: 14, goalsAgainst: 4, rating: 8.6 },
  { code: "FRA", name: "France",    flag: "🇫🇷", rank: 2, form: ["W","L","W","W","D"], goalsFor: 12, goalsAgainst: 6, rating: 8.4 },
  { code: "BRA", name: "Brazil",    flag: "🇧🇷", rank: 3, form: ["W","W","W","D","L"], goalsFor: 13, goalsAgainst: 5, rating: 8.5 },
  { code: "ENG", name: "England",   flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", rank: 4, form: ["D","W","W","L","W"], goalsFor: 11, goalsAgainst: 5, rating: 8.2 },
  { code: "ESP", name: "Spain",     flag: "🇪🇸", rank: 5, form: ["W","W","W","W","D"], goalsFor: 15, goalsAgainst: 3, rating: 8.5 },
  { code: "POR", name: "Portugal",  flag: "🇵🇹", rank: 6, form: ["W","D","W","W","W"], goalsFor: 13, goalsAgainst: 4, rating: 8.3 },
  { code: "NED", name: "Netherlands", flag: "🇳🇱", rank: 7, form: ["W","L","D","W","W"], goalsFor: 10, goalsAgainst: 6, rating: 8.0 },
  { code: "GER", name: "Germany",   flag: "🇩🇪", rank: 8, form: ["L","W","D","W","W"], goalsFor: 11, goalsAgainst: 7, rating: 7.9 },
  { code: "BEL", name: "Belgium",   flag: "🇧🇪", rank: 9, form: ["W","D","L","W","D"], goalsFor: 9,  goalsAgainst: 6, rating: 7.8 },
  { code: "ITA", name: "Italy",     flag: "🇮🇹", rank: 10, form: ["D","W","W","D","W"], goalsFor: 10, goalsAgainst: 5, rating: 7.9 },
  { code: "CRO", name: "Croatia",   flag: "🇭🇷", rank: 11, form: ["W","W","D","L","W"], goalsFor: 9,  goalsAgainst: 6, rating: 7.7 },
  { code: "URU", name: "Uruguay",   flag: "🇺🇾", rank: 12, form: ["W","D","W","W","L"], goalsFor: 10, goalsAgainst: 7, rating: 7.8 },
  { code: "USA", name: "USA",       flag: "🇺🇸", rank: 13, form: ["W","L","W","D","W"], goalsFor: 8,  goalsAgainst: 7, rating: 7.5 },
  { code: "MEX", name: "Mexico",    flag: "🇲🇽", rank: 14, form: ["L","W","D","W","D"], goalsFor: 7,  goalsAgainst: 8, rating: 7.4 },
  { code: "JPN", name: "Japan",     flag: "🇯🇵", rank: 15, form: ["W","W","D","W","L"], goalsFor: 9,  goalsAgainst: 6, rating: 7.6 },
  { code: "MAR", name: "Morocco",   flag: "🇲🇦", rank: 16, form: ["W","D","W","D","W"], goalsFor: 8,  goalsAgainst: 5, rating: 7.7 },
];

export function predict(a: Team, b: Team, stage: string, venue: string) {
  // Simple deterministic "AI" model based on rank, form, rating, venue
  const formScore = (t: Team) =>
    t.form.reduce((s, r) => s + (r === "W" ? 3 : r === "D" ? 1 : 0), 0) / 15;

  const rankScore = (t: Team) => 1 - (t.rank - 1) / 32;

  const baseA = rankScore(a) * 0.45 + formScore(a) * 0.30 + (a.rating / 10) * 0.25;
  const baseB = rankScore(b) * 0.45 + formScore(b) * 0.30 + (b.rating / 10) * 0.25;

  let advA = 0, advB = 0;
  if (venue === "Home") advA += 0.05;
  if (venue === "Away") advB += 0.05;
  if (stage === "Final") { advA *= 0.5; advB *= 0.5; }

  const sA = baseA + advA;
  const sB = baseB + advB;
  const drawFactor = 1 - Math.abs(sA - sB) * 1.6;
  const draw = Math.max(0.12, Math.min(0.34, drawFactor * 0.28));

  const remaining = 1 - draw;
  const total = sA + sB || 1;
  const winA = (sA / total) * remaining;
  const winB = (sB / total) * remaining;

  const round = (n: number) => Math.round(n * 1000) / 10;
  return {
    teamA: round(winA),
    draw: round(draw),
    teamB: round(winB),
    winner: winA > winB ? "A" : winB > winA ? "B" : "D",
  };
}

export const UPCOMING = [
  { a: "ARG", b: "BRA", date: "Jun 12, 2026", time: "20:00", stage: "Group A" },
  { a: "FRA", b: "GER", date: "Jun 14, 2026", time: "18:00", stage: "Group C" },
  { a: "ESP", b: "POR", date: "Jun 15, 2026", time: "21:00", stage: "Group B" },
  { a: "ENG", b: "NED", date: "Jun 16, 2026", time: "19:30", stage: "Group D" },
  { a: "JPN", b: "MAR", date: "Jun 17, 2026", time: "17:00", stage: "Group E" },
  { a: "ITA", b: "URU", date: "Jun 18, 2026", time: "20:00", stage: "Group F" },
];
