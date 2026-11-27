import type { Board, Direction, GameState, MergeNote, MoveMotion, RandomSource, TileTravel } from "./types";

export const boardSize = 4;
export const goal = 2048;
const mergeNoteLimit = 5;
const emptyBoard: Board = [
  0, 0, 0, 0,
  0, 0, 0, 0,
  0, 0, 0, 0,
  0, 0, 0, 0
];

function sample(random: RandomSource): number {
  const value = random();
  if (!(value >= 0 && value < 1)) throw new RangeError("2048 random source must return a number in [0, 1).");
  return value;
}

function spawnTile(board: Board, random: RandomSource): { board: Board; index: number } {
  const empty = board.flatMap((value, index) => value === 0 ? [index] : []);
  if (empty.length === 0) throw new Error("Cannot spawn a tile on a full 2048 board.");

  const next: [...Board] = [...board];
  const index = empty[Math.floor(sample(random) * empty.length)];
  next[index] = sample(random) < 0.9 ? 2 : 4;
  return { board: next, index };
}

export function newGame(random: RandomSource, bestScore = 0): GameState {
  return {
    current: {
      board: spawnTile(spawnTile(emptyBoard, random).board, random).board,
      score: 0,
      moves: 0,
      mergeCount: 0,
      mergeNotes: [],
      hasWon: false,
      gameOver: false
    },
    previous: null,
    bestScore,
    hasEverWon: false
  };
}

// Each line starts at the edge the tiles are moving toward.
function cellIndex(direction: Direction, line: number, offset: number): number {
  switch (direction) {
    case "left": return line * boardSize + offset;
    case "right": return line * boardSize + boardSize - 1 - offset;
    case "up": return offset * boardSize + line;
    case "down": return (boardSize - 1 - offset) * boardSize + line;
  }
}

function resolveSlide(board: Board, direction: Direction) {
  const next: [...Board] = [...emptyBoard];
  const mergedValues: number[] = [];
  const mergedIndices: number[] = [];
  const paths: TileTravel[] = [];

  for (let line = 0; line < boardSize; line++) {
    const tiles: { from: number; value: number }[] = [];
    for (let offset = 0; offset < boardSize; offset++) {
      const from = cellIndex(direction, line, offset);
      const value = board[from];
      if (value !== 0) tiles.push({ from, value });
    }

    for (let read = 0, write = 0; read < tiles.length; read++, write++) {
      const { from, value } = tiles[read];
      const target = cellIndex(direction, line, write);
      const neighbor = tiles[read + 1];
      paths.push({ from, to: target, value });
      if (neighbor && value === neighbor.value) {
        next[target] = value * 2;
        mergedValues.push(next[target]);
        mergedIndices.push(target);
        paths.push({ from: neighbor.from, to: target, value });
        read++;
      } else {
        next[target] = value;
      }
    }
  }

  return { board: next.some((value, index) => value !== board[index]) ? next : board, mergedValues, mergedIndices, paths };
}

export function slideBoard(board: Board, direction: Direction): { board: Board; mergedValues: readonly number[] } {
  const slide = resolveSlide(board, direction);
  return { board: slide.board, mergedValues: slide.mergedValues };
}

export function isGameOver(board: Board): boolean {
  for (let index = 0; index < board.length; index++) {
    const value = board[index];
    if (value === 0) return false;
    if (index % boardSize < boardSize - 1 && value === board[index + 1]) return false;
    if (index + boardSize < board.length && value === board[index + boardSize]) return false;
  }
  return true;
}

export function move(game: GameState, direction: Direction, random: RandomSource): GameState {
  return moveWithMotion(game, direction, random)?.game ?? game;
}

export function moveWithMotion(game: GameState, direction: Direction, random: RandomSource): {
  game: GameState;
  motion: MoveMotion;
} | null {
  const { current } = game;
  if (current.gameOver) return null;

  const slide = resolveSlide(current.board, direction);
  if (slide.board === current.board) return null;

  const { board, index } = spawnTile(slide.board, random);
  const moves = current.moves + 1;
  const notes = slide.mergedValues.map((result): MergeNote => ({
    value: result / 2,
    result,
    scoreGain: result,
    moveNumber: moves,
    direction
  }));
  const score = current.score + notes.reduce((sum, note) => sum + note.scoreGain, 0);
  const hasWon = current.hasWon || slide.mergedValues.includes(goal);

  return {
    game: {
      current: {
        board,
        score,
        moves,
        mergeCount: current.mergeCount + notes.length,
        mergeNotes: notes.length ? [...current.mergeNotes, ...notes].slice(-mergeNoteLimit) : current.mergeNotes,
        hasWon,
        gameOver: isGameOver(board)
      },
      previous: current,
      bestScore: Math.max(game.bestScore, score),
      hasEverWon: game.hasEverWon || hasWon
    },
    motion: { tiles: slide.paths, mergedIndices: slide.mergedIndices, spawnedIndex: index }
  };
}

export function undo(game: GameState): GameState {
  if (!game.previous) return game;
  return { ...game, current: game.previous, previous: null };
}
