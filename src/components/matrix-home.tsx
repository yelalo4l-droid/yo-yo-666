import type { CSSProperties } from "react";
import Link from "next/link";
import { baseDomain, games, gameUrl } from "@/lib/games";

export function MatrixHome() {
  return (
    <main className="matrix-shell">
      <header className="matrix-hero">
        <div>
          <p className="matrix-kicker">YO-YO-666 Arcade</p>
          <h1>Small daily games, one clean hub.</h1>
          <p className="matrix-copy">
            A lightweight game matrix for quick rounds: merge tiles, solve grids, crack words,
            and open a new puzzle slot whenever the next idea is ready.
          </p>
        </div>
        <div className="domain-card" aria-label="Primary domain">
          <span>Main domain</span>
          <strong>{baseDomain}</strong>
        </div>
      </header>

      <section className="game-grid" aria-label="Game directory">
        {games.map(game => (
          <article className="game-tile" key={game.slug} style={{ "--tile-accent": game.accent } as CSSProperties}>
            <div className="tile-top">
              <span>{game.shortTitle}</span>
              <em>{game.status === "live" ? "Live" : "Starter"}</em>
            </div>
            <h2>{game.title}</h2>
            <p>{game.description}</p>
            <div className="tile-actions">
              <Link href={`/games/${game.slug}`}>Open local route</Link>
              <a href={gameUrl(game.slug)}>Open subdomain</a>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
