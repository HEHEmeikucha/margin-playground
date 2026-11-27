export const memoryMatchSlug = "memory-match";

export const difficulties = ["easy", "normal", "hard"] as const;
export type Difficulty = (typeof difficulties)[number];

export const cardCounts: Record<Difficulty, number> = { easy: 8, normal: 12, hard: 20 };
export const mismatchDelay = 850;

const faces = ["sun", "moon", "star", "flower", "diamond", "bolt", "cloud", "leaf", "snowflake", "heart"] as const;
export type Face = (typeof faces)[number];

type Round = {
  difficulty: Difficulty;
  deck: readonly Face[] | null;
  open: readonly number[];
  matched: readonly number[];
  moves: number;
  startedAt: number | null;
  finishedAt: number | null;
  feedback: "ready" | "first" | "match" | "miss" | "retry" | "complete";
};

type Action =
  | { type: "reset"; difficulty: Difficulty; deck: readonly Face[] }
  | { type: "flip"; index: number; now: number }
  | { type: "cover"; open: readonly number[] };

export function newRound(difficulty: Difficulty = "easy", deck: readonly Face[] | null = null): Round {
  return { difficulty, deck, open: [], matched: [], moves: 0, startedAt: null, finishedAt: null, feedback: "ready" };
}

export function shuffleDeck(difficulty: Difficulty, previous?: readonly Face[], random = Math.random): Face[] {
  const deck = faces.slice(0, cardCounts[difficulty] / 2).flatMap(face => [face, face]);
  for (let index = deck.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [deck[index], deck[other]] = [deck[other], deck[index]];
  }
  if (previous?.length === deck.length && deck.every((face, index) => face === previous[index])) {
    // Swapping two different faces breaks a repeat without another shuffle that could also repeat.
    const first = Math.floor(random() * deck.length);
    const different = deck.flatMap((face, index) => face === deck[first] ? [] : [index]);
    const other = different[Math.floor(random() * different.length)];
    [deck[first], deck[other]] = [deck[other], deck[first]];
  }
  return deck;
}

export function canFlip(round: Round, index: number): boolean {
  return round.deck !== null && Number.isInteger(index) && index >= 0 && index < round.deck.length &&
    round.finishedAt === null && round.open.length < 2 && !round.open.includes(index) && !round.matched.includes(index);
}

export function reduceRound(round: Round, action: Action): Round {
  switch (action.type) {
    case "reset":
      return newRound(action.difficulty, action.deck);
    case "flip": {
      if (!round.deck || !canFlip(round, action.index)) return round;
      const open = [...round.open, action.index];
      if (open.length === 1) return { ...round, open, startedAt: round.startedAt ?? action.now, feedback: "first" };

      const moves = round.moves + 1;
      if (round.deck[open[0]] !== round.deck[open[1]]) return { ...round, open, moves, feedback: "miss" };

      const matched = [...round.matched, ...open];
      const complete = matched.length === round.deck.length;
      return { ...round, open: [], moves, matched, finishedAt: complete ? action.now : null, feedback: complete ? "complete" : "match" };
    }
    case "cover":
      // The selection belongs to one attempt, so a stale timeout cannot cover cards from a new one.
      if (round.open !== action.open || round.open.length !== 2) return round;
      return { ...round, open: [], feedback: "retry" };
  }
}

export function elapsedSeconds(round: Round, now: number): number {
  if (round.startedAt === null) return 0;
  return Math.max(0, Math.floor(((round.finishedAt ?? now) - round.startedAt) / 1000));
}
