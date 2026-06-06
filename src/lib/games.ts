export type GameSlug = "2048" | "sudoku" | "word" | "puzzle";

export type GameMeta = {
  slug: GameSlug;
  title: string;
  shortTitle: string;
  description: string;
  status: "live" | "starter";
  accent: string;
};

export const baseDomain = "yo-yo-666.com";

export const games: GameMeta[] = [
  {
    slug: "2048",
    title: "Daily 2048",
    shortTitle: "2048",
    description: "Classic 4x4 merge gameplay with daily challenge mode, undo, sharing, and leaderboards.",
    status: "live",
    accent: "#f2b66d"
  },
  {
    slug: "sudoku",
    title: "Daily Sudoku",
    shortTitle: "Sudoku",
    description: "A clean number-grid starter page ready for difficulty modes, notes, hints, and streaks.",
    status: "starter",
    accent: "#7fc7ff"
  },
  {
    slug: "word",
    title: "Word Grid",
    shortTitle: "Word",
    description: "A word puzzle starter page for daily categories, guessing rounds, and shareable results.",
    status: "starter",
    accent: "#8ee6b5"
  },
  {
    slug: "puzzle",
    title: "Logic Puzzle",
    shortTitle: "Puzzle",
    description: "A compact logic puzzle starter page for tile, pattern, and visual reasoning games.",
    status: "starter",
    accent: "#d7a6ff"
  }
];

export function gameUrl(slug: GameSlug) {
  return `https://${slug}.${baseDomain}`;
}

export function getGame(slug: string) {
  return games.find(game => game.slug === slug);
}
