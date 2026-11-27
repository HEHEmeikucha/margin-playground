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
const output = mkdtempSync(join(tmpdir(), "margin-2048-"));
let engine;
try {
  execFileSync(process.execPath, [
    join(typescript, "bin/tsc"), "--ignoreConfig", "--module", "node16", "--target", "es2022",
    "--strict", "--skipLibCheck", "--outDir", output,
    fileURLToPath(new URL("../src/experiments/2048/engine.ts", import.meta.url))
  ], { stdio: "inherit" });
  engine = require(join(output, "engine.js"));
} finally {
  rmSync(output, { recursive: true, force: true });
}
const { isGameOver, move, moveWithMotion, newGame, slideBoard, undo } = engine;

const grid = (...rows) => Array.from({ length: 4 }, (_, row) => rows[row] ?? [0, 0, 0, 0]).flat();
const first = () => 0;
const last = () => 0.999;
const unexpectedRandom = () => assert.fail("this action should not draw randomness");
const randomSequence = (...values) => () => {
  assert.ok(values.length, "random sequence exhausted");
  return values.shift();
};
const fixture = (board, snapshot = {}) => {
  const game = newGame(first);
  return {
    ...game,
    current: Object.freeze({
      ...game.current,
      board: Object.freeze(board),
      gameOver: isGameOver(board),
      ...snapshot
    })
  };
};

test("a new 4x4 game places two tiles in distinct cells and respects the 90% cutoff", () => {
  const game = newGame(randomSequence(0, 0.899999, 0.999, 0.9));
  assert.deepEqual(game.current, {
    board: grid([2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 4]),
    score: 0,
    moves: 0,
    mergeCount: 0,
    mergeNotes: [],
    hasWon: false,
    gameOver: false
  });
  assert.equal(game.previous, null);
  assert.equal(game.bestScore, 0);
  assert.equal(game.hasEverWon, false);
});

const directionalBoard = Object.freeze(grid([0, 2, 0, 2], [4, 0, 0, 4], [0, 2, 0, 4], [4, 0, 0, 2]));
const directions = {
  left: grid([4, 0, 0, 0], [8, 0, 0, 0], [2, 4, 0, 0], [4, 2, 0, 0]),
  right: grid([0, 0, 0, 4], [0, 0, 0, 8], [0, 0, 2, 4], [0, 0, 4, 2]),
  up: grid([8, 4, 0, 2], [0, 0, 0, 8], [0, 0, 0, 2]),
  down: grid([0, 0, 0, 0], [0, 0, 0, 2], [0, 0, 0, 8], [8, 4, 0, 2])
};

for (const [direction, expected] of Object.entries(directions)) {
  test(`sliding ${direction} compresses and merges from the destination edge`, () => {
    assert.deepEqual(slideBoard(directionalBoard, direction).board, expected);
  });
}

test("a tile merges at most once and the edge-most pair takes priority", () => {
  const board = grid([2, 2, 2, 2], [2, 2, 4, 0], [0, 2, 2, 2]);
  assert.deepEqual(slideBoard(board, "left"), {
    board: grid([4, 4, 0, 0], [4, 4, 0, 0], [4, 2, 0, 0]),
    mergedValues: [4, 4, 4, 4]
  });
  assert.deepEqual(slideBoard(board, "right").board, grid([0, 0, 4, 4], [0, 0, 4, 4], [0, 0, 2, 4]));
});

test("a move records both original merge tiles, including a stationary partner, and the new tile", () => {
  const game = fixture(grid([0, 2, 0, 2], [4, 0, 4, 0], [0, 0, 0, 8]));
  const result = moveWithMotion(game, "left", last);
  assert.deepEqual(result.game, move(game, "left", last));
  assert.deepEqual(result.motion, {
    tiles: [
      { from: 1, to: 0, value: 2 }, { from: 3, to: 0, value: 2 },
      { from: 4, to: 4, value: 4 }, { from: 6, to: 4, value: 4 },
      { from: 11, to: 8, value: 8 }
    ],
    mergedIndices: [0, 4],
    spawnedIndex: 15
  });
});

test("for each direction, original tile paths reconstruct the settled board without the spawn", () => {
  for (const [direction, board] of Object.entries(directions)) {
    const before = fixture(directionalBoard);
    const { game, motion } = moveWithMotion(before, direction, first);
    const settled = grid();
    const visits = grid();
    const origins = new Set();
    for (const { from, to, value } of motion.tiles) {
      assert.ok(!origins.has(from), `${direction}: each source appears only once`);
      origins.add(from);
      assert.equal(value, directionalBoard[from]);
      if (direction === "up" || direction === "down") {
        assert.equal(from % 4, to % 4);
        assert.ok(direction === "up" ? to <= from : to >= from);
      } else {
        assert.equal(Math.floor(from / 4), Math.floor(to / 4));
        assert.ok(direction === "left" ? to <= from : to >= from);
      }
      settled[to] += value;
      visits[to]++;
    }
    assert.equal(origins.size, directionalBoard.filter(Boolean).length);
    assert.deepEqual(settled, board);
    assert.deepEqual(motion.mergedIndices.toSorted((a, b) => a - b), visits.flatMap((count, i) => count === 2 ? [i] : []));
    assert.equal(settled[motion.spawnedIndex], 0);
    assert.equal(game.current.board[motion.spawnedIndex], 2);
  }
});

test("moves that cannot change the board do not produce motion or consume randomness", () => {
  assert.equal(moveWithMotion(fixture(grid([2, 0, 0, 0])), "left", unexpectedRandom), null);
  const blocked = fixture(grid([2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]));
  assert.equal(moveWithMotion(blocked, "left", unexpectedRandom), null);
});

test("one effective move scores all merges and spawns exactly one tile", () => {
  const game = fixture(grid([2, 2, 4, 4]));
  const shifted = move(Object.freeze(game), "left", randomSequence(0.999, 0.9));
  assert.deepEqual(shifted.current.board, grid([4, 8, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 4]));
  assert.equal(shifted.current.score, 12);
  assert.equal(shifted.bestScore, 12);
  assert.equal(shifted.current.moves, 1);
  assert.equal(shifted.current.mergeCount, 2);
  assert.deepEqual(shifted.current.mergeNotes, [
    { value: 2, result: 4, scoreGain: 4, moveNumber: 1, direction: "left" },
    { value: 4, result: 8, scoreGain: 8, moveNumber: 1, direction: "left" }
  ]);
  assert.equal(shifted.previous, game.current);
});

test("a pure slide counts once but does not change the score or notes", () => {
  const game = fixture(grid([0, 0, 0, 4]));
  const shifted = move(game, "left", randomSequence(0, 0));
  assert.deepEqual(shifted.current.board, grid([4, 2, 0, 0]));
  assert.equal(shifted.current.moves, 1);
  assert.equal(shifted.current.score, 0);
  assert.equal(shifted.current.mergeCount, 0);
  assert.equal(shifted.current.mergeNotes, game.current.mergeNotes);
});

test("an ineffective move consumes no randomness and preserves single-step undo", () => {
  const game = fixture(grid([0, 0, 0, 4]));
  assert.equal(undo(game), game);
  const shifted = move(game, "left", first);
  assert.equal(move(shifted, "up", unexpectedRandom), shifted);
  const restored = undo(shifted);
  assert.deepEqual(restored, game);
  assert.equal(undo(restored), restored);
  assert.equal(undo(move(restored, "left", first)).current, game.current);
});

test("undo restores the previous notes even after truncation, as well as all round counters", () => {
  const mergeNotes = Object.freeze([{ value: 2, result: 4, scoreGain: 4, moveNumber: 3, direction: "down" }]);
  const game = fixture(grid([2, 2, 4, 4], [8, 8, 16, 16], [32, 32, 64, 64], [128, 128, 256, 256]), {
    score: 4, moves: 3, mergeCount: 1, mergeNotes
  });
  const shifted = move(game, "left", first);
  assert.equal(shifted.current.mergeCount, 9);
  assert.deepEqual(shifted.current.mergeNotes.map(note => note.result), [32, 64, 128, 256, 512]);
  assert.ok(shifted.current.mergeNotes.every(note => note.moveNumber === 4 && note.direction === "left"));
  assert.equal(undo(shifted).current, game.current);
});

test("undo and restart do not lower the high score, and restart clears the round", () => {
  const game = fixture(grid([4, 4, 0, 0]));
  const shifted = move(game, "left", first);
  const restored = undo(shifted);
  assert.equal(restored.current.score, 0);
  assert.equal(restored.bestScore, 8);
  const restarted = newGame(first, restored.bestScore);
  assert.deepEqual(restarted, { ...newGame(first), bestScore: 8 });
  assert.equal(move(restarted, "left", first).bestScore, 8);
});

test("2048 does not block further moves, and undo rewinds the board achievement without repeating the milestone", () => {
  const game = fixture(grid([1024, 1024, 0, 0]));
  const won = move(game, "left", last);
  assert.equal(won.current.score, 2048);
  assert.equal(won.current.hasWon, true);
  assert.equal(won.hasEverWon, true);
  assert.equal(won.current.gameOver, false);
  const continued = move(won, "down", last);
  assert.equal(continued.current.moves, 2);
  assert.equal(continued.current.hasWon, true);
  assert.equal(undo(continued).current, won.current);

  const restored = undo(won);
  assert.equal(restored.current.hasWon, false);
  assert.equal(restored.hasEverWon, true);
  const wonAgain = move(restored, "left", first);
  assert.equal(wonAgain.current.hasWon, true);
  assert.equal(wonAgain.hasEverWon, restored.hasEverWon);
  assert.equal(newGame(first, wonAgain.bestScore).hasEverWon, false);
});

const fullBoard = grid([2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]);

test("the game ends only without an empty cell or a horizontal or vertical merge", () => {
  assert.equal(isGameOver(fullBoard), true);
  assert.equal(isGameOver(grid([2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 16, 16])), false);
  assert.equal(isGameOver(grid([2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 16, 4])), false);
  assert.equal(isGameOver(grid([2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 0])), false);
});

test("a spawn can end the round, but undo still restores the playable board", () => {
  const game = fixture(grid([2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 0, 4]));
  const finished = move(game, "left", first);
  assert.deepEqual(finished.current.board, fullBoard);
  assert.equal(finished.current.gameOver, true);
  for (const direction of Object.keys(directions)) {
    assert.equal(move(finished, direction, unexpectedRandom), finished);
  }
  assert.equal(undo(finished).current, game.current);
  assert.equal(undo(finished).current.gameOver, false);
});

test("random sources outside the [0, 1) contract fail explicitly", () => {
  for (const sample of [-0.01, 1, NaN]) {
    assert.throws(() => newGame(() => sample), RangeError);
  }
});
