export const ROUND_SECONDS = 60;
export const STORY_LIMIT = 1800;

const WORD_BANK = [
  "lantern", "gravity", "pigeon", "velvet", "echo", "suitcase", "orbit",
  "mushroom", "postcard", "thunder", "teacup", "midnight", "mirror", "comet",
  "staircase", "lemon", "umbrella", "elevator", "ocean", "button", "whisper",
  "dinosaur", "static", "pocket", "moonlight", "cassette", "museum", "robot",
  "paper", "garden", "signal", "tunnel", "candle", "fireworks", "window",
  "blueprint", "island", "clockwork", "feather", "snowglobe", "raincoat",
  "footprint", "planet", "recipe", "bicycle", "secret", "soap", "magnet"
];

type Round = {
  phase: "playing" | "submitted" | "expired";
  words: string[];
  story: string;
  deadline: number;
  remaining: number;
  confirmRedraw: boolean;
};

export type WordGame = { phase: "ready" } | Round;

type Action = { now: number } & (
  | { type: "start" | "redraw" | "discard"; words: string[] }
  | { type: "write"; story: string }
  | { type: "tick" | "submit" | "cancel-redraw" }
);

export function drawWords(previousWords: readonly string[] = []): string[] {
  const pool = WORD_BANK.filter((word) => !previousWords.includes(word));

  return Array.from({ length: 3 }, () => {
    const index = Math.floor(Math.random() * pool.length);
    return pool.splice(index, 1)[0];
  });
}

export function writingUnits(story: string): string[] {
  return story.normalize("NFC")
    .replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu, " $& ")
    .match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu) ?? [];
}

export function countUsedWords(units: string[], words: string[]): number {
  const used = new Set(units.map((unit) => unit.toLowerCase()));
  return words.filter((word) => used.has(word)).length;
}

function startRound(words: string[], now: number): Round {
  return {
    phase: "playing",
    words,
    story: "",
    deadline: now + ROUND_SECONDS * 1000,
    remaining: ROUND_SECONDS,
    confirmRedraw: false
  };
}

export function reduceWordGame(game: WordGame, action: Action): WordGame {
  if (game.phase !== "playing") {
    return action.type === "start" ? startRound(action.words, action.now) : game;
  }

  const remaining = Math.max(0, Math.min(game.remaining, Math.ceil((game.deadline - action.now) / 1000)));
  if (remaining === 0) {
    return { ...game, phase: "expired", remaining, confirmRedraw: false };
  }

  switch (action.type) {
    case "tick":
      return remaining === game.remaining ? game : { ...game, remaining };
    case "write":
      return { ...game, story: action.story, remaining };
    case "submit":
      return game.story.trim()
        ? { ...game, phase: "submitted", remaining, confirmRedraw: false }
        : game;
    case "redraw":
      return game.story.trim()
        ? { ...game, confirmRedraw: true, remaining }
        : startRound(action.words, action.now);
    case "discard":
      return game.confirmRedraw ? startRound(action.words, action.now) : game;
    case "cancel-redraw":
      return { ...game, confirmRedraw: false, remaining };
    default:
      return game;
  }
}