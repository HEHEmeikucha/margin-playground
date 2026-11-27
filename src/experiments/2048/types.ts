type Row = [number, number, number, number];

export type Board = readonly [...Row, ...Row, ...Row, ...Row];
export type Direction = "up" | "down" | "left" | "right";
/** Returns a sample in [0, 1). */
export type RandomSource = () => number;

export type TileTravel = Readonly<{ from: number; to: number; value: number }>;

export type MoveMotion = Readonly<{
  tiles: readonly TileTravel[];
  mergedIndices: readonly number[];
  spawnedIndex: number;
}>;

export type MergeNote = Readonly<{
  value: number;
  result: number;
  scoreGain: number;
  moveNumber: number;
  direction: Direction;
}>;

export type GameSnapshot = Readonly<{
  board: Board;
  score: number;
  moves: number;
  mergeCount: number;
  mergeNotes: readonly MergeNote[];
  hasWon: boolean;
  gameOver: boolean;
}>;

export type GameState = Readonly<{
  current: GameSnapshot;
  previous: GameSnapshot | null;
  bestScore: number;
  hasEverWon: boolean;
}>;
