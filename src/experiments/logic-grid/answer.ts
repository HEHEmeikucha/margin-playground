import { measure, type Board, type Grid, type Mark } from "./engine";

export type Constraint = { a: string; b: string; mark: Mark };

export function checkAnswer(board: Board, grid: Grid, clues: readonly Constraint[]) {
  const progress = measure(board, grid);
  if (progress.pending.length) return { kind: "incomplete", ...progress } as const;
  if (!clues.every(clue => grid.get(board.key(clue.a, clue.b))?.mark === clue.mark)) {
    return { kind: "incorrect" } as const;
  }
  const base = board.categories.find(({ id }) => id === board.base);
  if (!base) throw new Error("Missing Logic Grid base category");
  const rows = base.entities.map(({ id }) => [
    id,
    ...board.categories.filter(category => category.id !== base.id).map(category => {
      const match = category.entities.find(entity => grid.get(board.key(id, entity.id))?.mark === "yes");
      if (!match) throw new Error("Incomplete Logic Grid match after validation");
      return match.id;
    })
  ]);
  return { kind: "correct", rows } as const;
}
