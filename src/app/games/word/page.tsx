import { StarterGamePage } from "@/components/starter-game-page";
import { getGame } from "@/lib/games";

export default function WordPage() {
  return <StarterGamePage game={getGame("word")!} />;
}
