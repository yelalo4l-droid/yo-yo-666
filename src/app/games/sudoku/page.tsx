import { StarterGamePage } from "@/components/starter-game-page";
import { getGame } from "@/lib/games";

export default function SudokuPage() {
  return <StarterGamePage game={getGame("sudoku")!} />;
}
