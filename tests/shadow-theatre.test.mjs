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
const output = mkdtempSync(join(tmpdir(), "margin-shadow-theatre-"));
let engine, game;
try {
  execFileSync(process.execPath, [
    join(typescript, "bin/tsc"), "--ignoreConfig", "--module", "node16", "--target", "es2022",
    "--strict", "--skipLibCheck", "--outDir", output,
    fileURLToPath(new URL("../src/experiments/shadow-theatre/state.ts", import.meta.url))
  ], { stdio: "inherit" });
  engine = require(join(output, "engine.js"));
  game = require(join(output, "state.js"));
} finally {
  rmSync(output, { recursive: true, force: true });
}
const { adjust, frame, initialLayout, inspect, lamp, limits, pieces, projectPoint, screens, solidVertices, wall } = engine;
const { initialState, reducer } = game;

const outcome = ({ front, side, valid, complete }) => [front.ready, side.ready, valid, complete];
const solution = [{ x: -5, z: 1, turn: 0 }, initialLayout[1]];

test("the same ray from the fixed light crosses two different screens", () => {
  // The chosen point is halfway between the lamp and front screen along the ray.
  const point = [0, 1, (wall + lamp[2]) / 2];
  const [frontX, frontY] = projectPoint(point, "front");
  assert.equal(frontX, (5 - frame.left) * frame.scale);
  assert.equal(frontY, (frame.top + 0.9) * frame.scale);
  assert.notDeepEqual(projectPoint(point, "side"), [frontX, frontY]);
  const far = projectPoint([0, 1, point[2] + 1], "front");
  assert.ok(far[0] < frontX && far[1] < frontY);
});

test("opening and side-only poses cannot pass; a small move produces a real trade-off", () => {
  const opening = inspect(initialLayout);
  assert.deepEqual(outcome(opening), [true, false, true, false]);
  const next = inspect(adjust(initialLayout, 0, { x: -1 }));
  assert.ok(next.front.score < opening.front.score && next.side.score > opening.side.score);
  assert.deepEqual(outcome(inspect([solution[0], { x: 3, z: -3, turn: 0 }])), [false, true, true, false]);
});

test("both masks must meet the threshold; changing to an equivalent pose is allowed", () => {
  assert.deepEqual(outcome(inspect(solution)), [true, true, true, true]);
  assert.deepEqual(outcome(inspect(adjust(solution, 0, { turn: 4 }))), [true, true, true, true]);
  const invalid = inspect([{ ...solution[0], x: -4.99 }, solution[1]]);
  assert.deepEqual(outcome(invalid), [true, true, false, false]);
  const clipped = inspect([solution[0], { x: 18, z: -4, turn: 0 }]);
  assert.ok(!clipped.front.fits && !clipped.complete);
});

test("every reachable piece fits both calibrated screens, including corners and all rotations", () => {
  for (const piece of pieces) {
    const [left, right] = limits(piece, "x");
    const [near, far] = limits(piece, "z");
    for (let x = left; x <= right; x++) {
      for (let z = near; z <= far; z++) {
        for (let turn = 0; turn < 8; turn++) {
          for (const vertex of solidVertices(piece, { x, z, turn })) {
            for (const screen of screens) {
              const [u, v] = projectPoint(vertex, screen);
              assert.ok(u >= 0 && u <= frame.width && v >= 0 && v <= frame.height);
            }
          }
        }
      }
    }
  }
});

test("movement clamps on each track and turns wrap without changing the other piece", () => {
  const moved = adjust(initialLayout, 0, { x: -99, z: 99, turn: -3 });
  assert.deepEqual(moved[0], { x: -7, z: 4, turn: 7 });
  assert.equal(moved[1], initialLayout[1]);
  assert.equal(adjust(moved, 0, { x: -1, z: 1, turn: 8 }), moved);
});

test("stepping and dragging share undo; stale drag commits and no-ops do not change history", () => {
  const nudged = reducer(initialState, { type: "adjust", piece: 0, delta: { x: -1 } });
  assert.deepEqual(nudged.history, [initialLayout]);
  const placed = reducer(nudged, { type: "place", base: nudged.layout, layout: solution });
  assert.deepEqual(placed.history, [initialLayout, nudged.layout]);
  assert.equal(reducer(nudged, { type: "place", base: initialLayout, layout: solution }), nudged);
  assert.equal(reducer(placed, { type: "place", base: solution, layout: [...solution] }), placed);
  const checked = reducer(placed, { type: "check", result: "complete" });
  assert.deepEqual(reducer(checked, { type: "undo" }), nudged);
  assert.equal(reducer(checked, { type: "reset" }), initialState);
});
