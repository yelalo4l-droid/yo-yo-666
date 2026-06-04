"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { addRandomTile, canMove, Direction, GameState, moveState, newGame, WIN_TILE } from "@/lib/game/engine";
import { createClient } from "@/lib/supabase/client";

type LeaderboardRow = {
  rank: number;
  user: string;
  score: number;
  highest_tile: number;
  moves: number;
  duration: number;
};

type Leaderboard = {
  today: LeaderboardRow[];
  week: LeaderboardRow[];
  allTime: LeaderboardRow[];
};

type DailyChallenge = {
  challenge_date: string;
  seed: string;
  initial_board: number[];
};

type SavedGame = {
  state: GameState;
  previous: GameState | null;
  startedAt: number;
  elapsedBeforePause: number;
  mode: "classic" | "daily";
  challengeDate?: string;
};

const STORAGE_KEY = "dwc-next-state";
const LOCAL_BEST_KEY = "dwc-next-best";
const LABELS: Record<number, string> = {
  2: "Food",
  4: "Cities",
  8: "Music",
  16: "Nature",
  32: "Film",
  64: "Books",
  128: "Archive",
  256: "Culture",
  512: "Arts",
  1024: "Worlds",
  2048: "Master"
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function todayLabel() {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric"
  }).format(new Date());
}

function cloneState(state: GameState): GameState {
  return { ...state, board: state.board.slice() };
}

function shareText(state: GameState) {
  return `🏆 2048\n\nScore: ${state.score}\n\nHighest Tile: ${state.highestTile}\n\nMoves: ${state.moves}`;
}

export function Game() {
  const supabase = useMemo(() => createClient(), []);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const submittedRef = useRef(false);

  const [mode, setMode] = useState<"classic" | "daily">("classic");
  const [state, setState] = useState<GameState>(() => newGame());
  const [previous, setPrevious] = useState<GameState | null>(null);
  const [best, setBest] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [elapsedBeforePause, setElapsedBeforePause] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [message, setMessage] = useState("");
  const [modal, setModal] = useState<"none" | "win" | "gameover" | "rules" | "share">("none");
  const [leaderboardTab, setLeaderboardTab] = useState<"today" | "week" | "allTime">("today");
  const [leaderboard, setLeaderboard] = useState<Leaderboard>({ today: [], week: [], allTime: [] });
  const [userId, setUserId] = useState<string | null>(null);
  const [daily, setDaily] = useState<DailyChallenge | null>(null);

  const duration = Math.max(0, Math.floor((now - startedAt) / 1000) + elapsedBeforePause);

  const playTone = useCallback((frequency: number) => {
    if (!soundOn || typeof window === "undefined") return;
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = "sine";
    gain.gain.setValueAtTime(0.045, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.09);
  }, [soundOn]);

  const loadLeaderboard = useCallback(async () => {
    try {
      const response = await fetch("/api/leaderboard", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as Leaderboard;
      setLeaderboard({
        today: data.today ?? [],
        week: data.week ?? [],
        allTime: data.allTime ?? []
      });
    } catch {
      setLeaderboard({ today: [], week: [], allTime: [] });
    }
  }, []);

  const saveProgress = useCallback((nextState = state, nextPrevious = previous) => {
    const payload: SavedGame = {
      state: nextState,
      previous: nextPrevious,
      startedAt,
      elapsedBeforePause,
      mode,
      challengeDate: daily?.challenge_date
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [daily?.challenge_date, elapsedBeforePause, mode, previous, startedAt, state]);

  const submitSession = useCallback(async (finalState: GameState) => {
    if (submittedRef.current || !userId || !supabase) return;
    submittedRef.current = true;

    const session = {
      userid: userId,
      score: finalState.score,
      highest_tile: finalState.highestTile,
      moves: finalState.moves,
      duration
    };

    await supabase.from("game_sessions").insert(session);

    const { data: existing } = await supabase
      .from("user_stats")
      .select("*")
      .eq("userid", userId)
      .maybeSingle();

    await supabase.from("user_stats").upsert({
      userid: userId,
      best_score: Math.max(existing?.best_score ?? 0, session.score),
      best_tile: Math.max(existing?.best_tile ?? 0, session.highest_tile),
      total_games: (existing?.total_games ?? 0) + 1,
      total_moves: (existing?.total_moves ?? 0) + session.moves,
      total_play_time: (existing?.total_play_time ?? 0) + session.duration,
      updated_at: new Date().toISOString()
    });

    void loadLeaderboard();
  }, [duration, loadLeaderboard, supabase, userId]);

  const resetGame = useCallback((nextMode = mode, challenge = daily) => {
    const base = nextMode === "daily" && challenge?.initial_board ? newGame(challenge.initial_board) : newGame();
    submittedRef.current = false;
    setMode(nextMode);
    setState(base);
    setPrevious(null);
    setStartedAt(Date.now());
    setElapsedBeforePause(0);
    setModal("none");
    setMessage(nextMode === "daily" ? "Daily challenge started." : "New game started.");
    localStorage.removeItem(STORAGE_KEY);
  }, [daily, mode]);

  const doMove = useCallback((direction: Direction) => {
    setState(current => {
      const before = cloneState(current);
      const result = moveState(current, direction);
      if (!result.changed) {
        setMessage("No tiles moved.");
        playTone(140);
        return current;
      }

      setPrevious(before);
      setBest(value => {
        const nextBest = Math.max(value, result.state.score);
        localStorage.setItem(LOCAL_BEST_KEY, String(nextBest));
        return nextBest;
      });
      setMessage(`Moved ${direction}.`);
      playTone(result.state.score > current.score ? 520 : 260);

      if (result.state.highestTile >= WIN_TILE && !current.won) {
        setModal("win");
      } else if (result.state.gameOver) {
        setModal("gameover");
        void submitSession(result.state);
      }

      return result.state;
    });
  }, [playTone, submitSession]);

  const undo = useCallback(() => {
    if (!previous) return;
    setState(previous);
    setPrevious(null);
    setMessage("Undid one move.");
  }, [previous]);

  const copyShare = useCallback(async () => {
    const text = shareText(state);
    await navigator.clipboard?.writeText(text);
    setMessage("Share card copied.");
  }, [state]);

  useEffect(() => {
    setBest(Number(localStorage.getItem(LOCAL_BEST_KEY) || 0));
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as SavedGame;
        setState(parsed.state);
        setPrevious(parsed.previous);
        setMode(parsed.mode);
        setStartedAt(Date.now());
        setElapsedBeforePause(parsed.elapsedBeforePause + Math.max(0, Math.floor((Date.now() - parsed.startedAt) / 1000)));
        setMessage("Restored saved game.");
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const map: Record<string, Direction | undefined> = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        w: "up",
        W: "up",
        s: "down",
        S: "down",
        a: "left",
        A: "left",
        d: "right",
        D: "right"
      };
      const direction = map[event.key];
      if (!direction) return;
      event.preventDefault();
      doMove(direction);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [doMove]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        setUserId(data.user.id);
        return;
      }
      const { data: anonymous } = await supabase.auth.signInAnonymously();
      setUserId(anonymous.user?.id ?? null);
    });
  }, [supabase]);

  useEffect(() => {
    fetch("/api/daily-challenge", { cache: "no-store" })
      .then(response => response.json())
      .then((data: DailyChallenge) => setDaily(data))
      .catch(() => setDaily(null));
    void loadLeaderboard();
  }, [loadLeaderboard]);

  useEffect(() => {
    saveProgress();
  }, [saveProgress, state, previous, mode]);

  const startDaily = () => {
    if (!daily?.initial_board) {
      setMessage("Daily challenge is not ready yet.");
      return;
    }
    resetGame("daily", daily);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    touchStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 28) return;
    doMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  };

  const leaderboardRows = leaderboard[leaderboardTab];
  const modalTitle = modal === "win" ? "2048" : modal === "gameover" ? "Game Over" : modal === "rules" ? "Rules" : "Share";
  const modalText = modal === "win"
    ? "You reached the winning tile. Keep playing or share your result."
    : modal === "gameover"
      ? "No legal moves remain. Your score has been saved."
      : modal === "rules"
        ? "Use arrow keys, WASD, or swipe. Equal numbers merge once per move. Every valid move adds a new random 2 or 4 tile."
        : "Copy your result card and send it anywhere.";

  return (
    <main className="shell">
      <section className="game-card" aria-label="Daily Word Categories game">
        <header className="masthead">
          <div>
            <p className="eyebrow">Daily 2048 · Word Categories</p>
            <h1>Daily Word<br />Categories</h1>
            <p className="tagline">Merge equal numbers. Category names are flavor; the rules are classic 2048.</p>
          </div>
          <button className="round-button" type="button" aria-label="Rules" onClick={() => setModal("rules")}>☰</button>
        </header>

        <section className="score-row" aria-label="Scores">
          <div className="score-box"><span>Score</span><strong>{formatNumber(state.score)}</strong></div>
          <div className="score-box"><span>Best</span><strong>{formatNumber(Math.max(best, state.score))}</strong></div>
          <div className="score-box"><span>Time</span><strong>{formatDuration(duration)}</strong></div>
        </section>

        <section className="daily-bar" aria-label="Daily puzzle details">
          <span>{mode === "daily" ? `Daily ${daily?.challenge_date ?? todayLabel()}` : todayLabel()}</span>
          <span><strong>Moves</strong> {state.moves}</span>
        </section>

        <div className="mode-toggle" aria-label="Game mode">
          <button type="button" className={mode === "classic" ? "active" : ""} onClick={() => resetGame("classic")}>Classic</button>
          <button type="button" className={mode === "daily" ? "active" : ""} onClick={startDaily}>Daily</button>
        </div>

        <div className="board" ref={boardRef} role="grid" aria-label="4 by 4 2048 board" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
          {state.board.map((value, index) => (
            <div
              className={`cell ${value ? `v${Math.min(value, 16384)}` : "empty"}`}
              role="gridcell"
              aria-label={value ? `${value} ${LABELS[value] ?? "Category"}` : "Empty"}
              key={`${index}-${value}`}
            >
              {value ? <div><strong>{value}</strong><span>{LABELS[value] ?? "Category"}</span></div> : null}
            </div>
          ))}
        </div>

        <section className="controls" aria-label="Game controls">
          <button className="control" type="button" onClick={() => resetGame(mode)}>↺ New</button>
          <button className="control" type="button" onClick={undo} disabled={!previous}>Undo</button>
          <button className="control" type="button" onClick={() => setSoundOn(value => !value)}>{soundOn ? "Sound On" : "Sound Off"}</button>
          <button className="control" type="button" onClick={() => setModal("share")}>Share</button>
        </section>

        <p className="help"><strong>Controls:</strong> arrow keys, WASD, or swipe. Progress is saved locally and restored on return.</p>
        <p className="sr" aria-live="polite">{message}</p>
      </section>

      <aside className="leaderboard" aria-label="Leaderboard">
        <h2>Leaderboard</h2>
        <div className="tabs">
          <button type="button" className={leaderboardTab === "today" ? "active" : ""} onClick={() => setLeaderboardTab("today")}>Today</button>
          <button type="button" className={leaderboardTab === "week" ? "active" : ""} onClick={() => setLeaderboardTab("week")}>Week</button>
          <button type="button" className={leaderboardTab === "allTime" ? "active" : ""} onClick={() => setLeaderboardTab("allTime")}>All</button>
        </div>
        {leaderboardRows.length ? leaderboardRows.map(row => (
          <div className="rank-row" key={`${leaderboardTab}-${row.rank}-${row.user}-${row.score}`}>
            <strong>#{row.rank}</strong>
            <div>
              <div>{row.user}</div>
              <small>{row.highest_tile} tile · {row.moves} moves</small>
            </div>
            <strong>{formatNumber(row.score)}</strong>
          </div>
        )) : (
          <p className="help">No submitted games yet. Play a complete game with Supabase configured to populate rankings.</p>
        )}
      </aside>

      <div className={`overlay ${modal !== "none" ? "show" : ""}`} role="dialog" aria-modal="true" aria-labelledby="modalTitle">
        <div className="modal">
          <h2 id="modalTitle">{modalTitle}</h2>
          <p>{modalText}</p>
          {(modal === "share" || modal === "win" || modal === "gameover") ? (
            <div className="share-card">{shareText(state)}</div>
          ) : null}
          <div className="modal-actions">
            <button type="button" onClick={() => setModal("none")}>{modal === "gameover" ? "Close" : "Continue"}</button>
            <button className="primary" type="button" onClick={modal === "share" || modal === "win" || modal === "gameover" ? copyShare : () => resetGame(mode)}>
              {modal === "share" || modal === "win" || modal === "gameover" ? "Copy" : "New game"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
