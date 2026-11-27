import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const typescript = dirname(require.resolve("typescript/package.json"));
const output = mkdtempSync(join(tmpdir(), "margin-memory-match-"));
let model;
try {
  execFileSync(process.execPath, [
    join(typescript, "bin/tsc"), "--ignoreConfig", "--module", "node16", "--target", "es2022",
    "--strict", "--skipLibCheck", "--outDir", output,
    fileURLToPath(new URL("../src/experiments/memory-match/game.ts", import.meta.url))
  ], { stdio: "inherit" });
  model = require(join(output, "game.js"));
} finally {
  rmSync(output, { recursive: true, force: true });
}
const { cardCounts, difficulties, elapsedSeconds, newRound, reduceRound, shuffleDeck } = model;

const orderedDeck = difficulty => shuffleDeck(difficulty, undefined, () => 0.999);
const start = (round, difficulty = round.difficulty, deck = orderedDeck(difficulty)) => reduceRound(round, { type: "reset", difficulty, deck });
const flip = (round, index, now = 1200) => reduceRound(round, { type: "flip", index, now });
const cover = round => reduceRound(round, { type: "cover", open: round.open });

test("each difficulty shuffles the expected number of cards with exactly two of each symbol", () => {
  assert.deepEqual(difficulties.map(level => cardCounts[level]), [8, 12, 20]);
  for (const level of difficulties) {
    const deck = shuffleDeck(level, undefined, () => 0);
    const frequency = new Map();
    for (const face of deck) frequency.set(face, (frequency.get(face) ?? 0) + 1);
    assert.equal(deck.length, cardCounts[level]);
    assert.equal(frequency.size, cardCounts[level] / 2);
    assert.ok([...frequency.values()].every(count => count === 2));
    assert.notDeepEqual(deck, orderedDeck(level));
  }
});

test("a new deck never repeats the last arrangement for the same difficulty, even on a shuffle collision", () => {
  for (const difficulty of difficulties) {
    const previous = Object.freeze(orderedDeck(difficulty));
    const deck = shuffleDeck(difficulty, previous, () => 0.999);
    assert.notDeepEqual(deck, previous);
    assert.deepEqual(deck.toSorted(), previous.toSorted());
  }
});

test("the first flip starts the stopwatch and only a second valid flip counts as one move", () => {
  const initial = newRound();
  const ready = start(initial);
  assert.equal(ready.difficulty, "easy");
  assert.equal(flip(initial, 0), initial);
  assert.deepEqual(ready.deck, orderedDeck("easy"));
  assert.equal(elapsedSeconds(ready, 9000), 0);
  assert.equal(flip(ready, 8), ready);
  const playing = flip(ready, 0, 1000);
  assert.deepEqual(playing.open, [0]);
  assert.equal(playing.deck, ready.deck);
  assert.equal(playing.moves, 0);
  assert.equal(elapsedSeconds(playing, 2400), 1);
  assert.equal(flip(playing, 0), playing);

  const matched = flip(playing, 1);
  assert.equal(matched.moves, 1);
  assert.deepEqual(matched.matched, [0, 1]);
  assert.deepEqual(matched.open, []);
  assert.equal(flip(matched, 1), matched);
});

test("a mismatch counts once, blocks further flips, and only covers the failed pair", () => {
  const matched = flip(flip(start(newRound()), 0), 1);
  const mismatch = flip(flip(matched, 2), 4);
  assert.deepEqual(mismatch.open, [2, 4]);
  assert.equal(mismatch.moves, 2);
  assert.equal(mismatch.feedback, "miss");
  assert.equal(flip(mismatch, 3), mismatch);
  const covered = cover(mismatch);
  assert.equal(covered.feedback, "retry");
  assert.deepEqual(covered.open, []);
  assert.deepEqual(covered.matched, [0, 1]);
  assert.equal(covered.moves, 2);
  assert.deepEqual(flip(covered, 2).open, [2]);
});

test("matching every pair freezes elapsed time on the last flip at all difficulties", () => {
  for (const difficulty of difficulties) {
    let round = flip(start(newRound(difficulty)), 0, 0);
    for (let index = 1; index < cardCounts[difficulty]; index++) round = flip(round, index, index * 1000);
    assert.equal(round.feedback, "complete");
    assert.equal(round.matched.length, cardCounts[difficulty]);
    assert.equal(round.moves, cardCounts[difficulty] / 2);
    assert.equal(elapsedSeconds(round, 100_000), cardCounts[difficulty] - 1);
    assert.equal(flip(round, 0), round);
  }
});

test("restarting or switching difficulty resets the round and ignores stale cover actions", () => {
  for (const level of ["easy", "hard"]) {
    const pending = flip(flip(start(newRound()), 0), 2);
    const previous = level === "easy" ? pending.deck : undefined;
    const deck = shuffleDeck(level, previous, () => 0.999);
    const reset = start(pending, level, deck);
    assert.deepEqual(reset, newRound(level, deck));
    assert.notDeepEqual(reset.deck, pending.deck);
    assert.equal(elapsedSeconds(reset, 3000), 0);
    const other = deck.findIndex(face => face !== deck[0]);
    const nextMismatch = flip(flip(reset, 0), other);
    const staleCover = reduceRound(nextMismatch, { type: "cover", open: pending.open });
    assert.equal(staleCover, nextMismatch);
    assert.deepEqual(cover(nextMismatch).open, []);
  }
});
