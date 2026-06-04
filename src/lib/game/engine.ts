export type Direction = "up" | "down" | "left" | "right";

export type GameState = {
  board: number[];
  score: number;
  highestTile: number;
  moves: number;
  won: boolean;
  gameOver: boolean;
};

export const SIZE = 4;
export const CELLS = SIZE * SIZE;
export const WIN_TILE = 2048;

export function emptyBoard() {
  return Array(CELLS).fill(0) as number[];
}

export function getHighestTile(board: number[]) {
  return Math.max(0, ...board);
}

function randomEmptyIndex(board: number[]) {
  const empty = board.map((value, index) => (value === 0 ? index : -1)).filter(index => index >= 0);
  if (!empty.length) return -1;
  return empty[Math.floor(Math.random() * empty.length)];
}

export function addRandomTile(board: number[]) {
  const next = board.slice();
  const index = randomEmptyIndex(next);
  if (index < 0) return next;
  next[index] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

export function newGame(initialBoard?: number[]): GameState {
  const board = initialBoard?.length === CELLS ? initialBoard.slice() : addRandomTile(addRandomTile(emptyBoard()));
  return {
    board,
    score: 0,
    highestTile: getHighestTile(board),
    moves: 0,
    won: false,
    gameOver: false
  };
}

function getLine(board: number[], direction: Direction, index: number) {
  const line: number[] = [];
  if (direction === "left" || direction === "right") {
    for (let c = 0; c < SIZE; c++) line.push(board[index * SIZE + c]);
  } else {
    for (let r = 0; r < SIZE; r++) line.push(board[r * SIZE + index]);
  }
  return direction === "right" || direction === "down" ? line.reverse() : line;
}

function setLine(board: number[], direction: Direction, index: number, line: number[]) {
  const values = direction === "right" || direction === "down" ? line.slice().reverse() : line;
  if (direction === "left" || direction === "right") {
    for (let c = 0; c < SIZE; c++) board[index * SIZE + c] = values[c];
  } else {
    for (let r = 0; r < SIZE; r++) board[r * SIZE + index] = values[r];
  }
}

function mergeLine(line: number[]) {
  const compact = line.filter(Boolean);
  const merged: number[] = [];
  let gained = 0;
  for (let i = 0; i < compact.length; i++) {
    if (compact[i] === compact[i + 1]) {
      const value = compact[i] * 2;
      merged.push(value);
      gained += value;
      i++;
    } else {
      merged.push(compact[i]);
    }
  }
  while (merged.length < SIZE) merged.push(0);
  return { line: merged, gained };
}

export function canMove(board: number[]) {
  for (let i = 0; i < CELLS; i++) {
    if (board[i] === 0) return true;
    const row = Math.floor(i / SIZE);
    const col = i % SIZE;
    if (col < SIZE - 1 && board[i] === board[i + 1]) return true;
    if (row < SIZE - 1 && board[i] === board[i + SIZE]) return true;
  }
  return false;
}

export function moveState(state: GameState, direction: Direction): { state: GameState; changed: boolean } {
  if (state.gameOver) return { state, changed: false };
  const before = state.board.join(",");
  const board = state.board.slice();
  let gained = 0;

  for (let i = 0; i < SIZE; i++) {
    const result = mergeLine(getLine(board, direction, i));
    gained += result.gained;
    setLine(board, direction, i, result.line);
  }

  if (board.join(",") === before) return { state, changed: false };

  const withNewTile = addRandomTile(board);
  const highestTile = getHighestTile(withNewTile);
  const next: GameState = {
    board: withNewTile,
    score: state.score + gained,
    highestTile,
    moves: state.moves + 1,
    won: state.won || highestTile >= WIN_TILE,
    gameOver: !canMove(withNewTile)
  };
  return { state: next, changed: true };
}
