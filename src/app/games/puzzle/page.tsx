import { StarterGamePage } from "@/components/starter-game-page";
import { getGame } from "@/lib/games";

export default function PuzzlePage() {
  return <StarterGamePage game={getGame("puzzle")!} />;
}
