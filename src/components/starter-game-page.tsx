import type { CSSProperties } from "react";
import Link from "next/link";
import { GameMeta, gameUrl } from "@/lib/games";

type StarterGamePageProps = {
  game: GameMeta;
};

export function StarterGamePage({ game }: StarterGamePageProps) {
  return (
    <main className="starter-shell" style={{ "--tile-accent": game.accent } as CSSProperties}>
      <nav className="starter-nav" aria-label="Game navigation">
        <Link href="/">Hub</Link>
        <a href={gameUrl(game.slug)}>{game.slug}.yo-yo-666.com</a>
      </nav>

      <section className="starter-hero">
        <p className="matrix-kicker">{game.status === "live" ? "Live game" : "Starter slot"}</p>
        <h1>{game.title}</h1>
        <p>{game.description}</p>
      </section>

      <section className="starter-board" aria-label={`${game.title} preview`}>
        {Array.from({ length: 16 }, (_, index) => (
          <div className="starter-cell" key={index}>
            {index % 5 === 0 ? game.shortTitle.slice(0, 1) : ""}
          </div>
        ))}
      </section>

      <section className="starter-panel">
        <h2>Next build steps</h2>
        <ul>
          <li>Add the rules engine and win/loss state.</li>
          <li>Persist daily seeds and completed games.</li>
          <li>Generate share text and connect rankings.</li>
        </ul>
      </section>
    </main>
  );
}
