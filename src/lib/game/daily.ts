export const BOARD_SIZE = 4;
export const BOARD_CELLS = BOARD_SIZE * BOARD_SIZE;

export function challengeDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(date);
}

export function makeSeed(date = challengeDate()) {
  return `dwc-${date}-${Math.random().toString(36).slice(2, 12)}`;
}

function hashSeed(seed: string) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function seededRandom(seed: string) {
  let state = hashSeed(seed) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 1000000) / 1000000;
  };
}

export function initialBoardFromSeed(seed: string) {
  const random = seededRandom(seed);
  const board = Array(BOARD_CELLS).fill(0) as number[];
  const first = Math.floor(random() * BOARD_CELLS);
  let second = Math.floor(random() * BOARD_CELLS);
  while (second === first) second = Math.floor(random() * BOARD_CELLS);
  board[first] = random() < 0.9 ? 2 : 4;
  board[second] = random() < 0.9 ? 2 : 4;
  return board;
}
