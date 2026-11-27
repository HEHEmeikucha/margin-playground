import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL("../src/experiments/rule-breaker/", import.meta.url));
const tsc = join(dirname(require.resolve("typescript/package.json")), "bin/tsc");
const output = mkdtempSync(join(tmpdir(), "margin-rule-breaker-"));
let engine, case001;
try {
  execFileSync(process.execPath, [
    tsc, "--ignoreConfig", "--module", "node16", "--target", "es2022", "--strict",
    "--skipLibCheck", "--outDir", output, join(root, "case-001.ts")
  ], { stdio: "inherit" });
  engine = require(join(output, "engine.js"));
  ({ case001 } = require(join(output, "case-001.js")));
} finally {
  rmSync(output, { recursive: true, force: true });
}

const { act, cellKey, move, parseRules, resolveWorld, start } = engine;
const word = (id, token, at) => ({ kind: "word", id, token, at });
const object = (id, noun, at) => ({ kind: "entity", id, noun, at });
const directions = { U: "up", D: "down", L: "left", R: "right" };
const action = letter => ({ type: "move", direction: directions[letter] });
const at = (world, id) => world.pieces.find(piece => piece.id === id).at;
const walls = new Set(case001.pieces.filter(piece => piece.noun === "WALL").map(piece => cellKey(piece.at)));
const step = (world, letter, board = case001) => {
  const result = move(board, world, directions[letter]);
  assert.equal(result.ok, true, `Expected successful ${letter}`);
  return result.world;
};
const replay = (sequence, world = start(case001).world) =>
  [...sequence].reduce((current, letter) => step(current, letter), world);
const history = sequence => [...sequence].reduce((session, letter) => act(case001, session, action(letter)), start(case001));

test("parses crossing horizontal and vertical sentences by stable token and source IDs", () => {
  const words = [
    word("box", "BOX", [0, 1]), word("is", "IS", [1, 1]), word("push", "PUSH", [2, 1]),
    word("wall", "WALL", [1, 0]), word("block", "BLOCK", [1, 2]),
    word("reverse", "STAR", [3, 1]), word("gap", "GOAL", [1, 4])
  ];
  assert.deepEqual(parseRules(words).map(rule => [rule.axis, rule.noun, rule.property, rule.sources]), [
    ["horizontal", "BOX", "PUSH", ["box", "is", "push"]],
    ["vertical", "WALL", "BLOCK", ["wall", "is", "block"]]
  ]);
});

test("word chains move atomically; BLOCK rejects the entire chain", () => {
  const board = { width: 6, height: 3 };
  const control = [word("m", "MOTE", [0, 0]), word("i", "IS", [1, 0]), word("c", "CONTROL", [2, 0])];
  const pieces = [...control, object("player", "MOTE", [0, 2]), word("a", "WALL", [1, 2]), word("b", "BOX", [2, 2])];
  const world = resolveWorld(pieces);
  const pushed = step(world, "R", board);
  assert.deepEqual(["player", "a", "b"].map(id => at(pushed, id)), [[1, 2], [2, 2], [3, 2]]);
  const blocked = resolveWorld([
    ...pieces, word("w", "WALL", [0, 1]), word("j", "IS", [1, 1]), word("bprop", "BLOCK", [2, 1]),
    object("wall", "WALL", [3, 2])
  ]);
  assert.deepEqual(move(board, blocked, "right"), { ok: false, reason: "blocked" });
  assert.deepEqual(["player", "a", "b"].map(id => at(blocked, id)), [[0, 2], [1, 2], [2, 2]]);
  assert.deepEqual(move({ width: 3, height: 3 }, world, "right"), { ok: false, reason: "edge" });
});

test("BOX IS PUSH comes from the sentence, and a PUSH + BLOCK object can be pushed but not crossed", () => {
  const board = { width: 6, height: 4 };
  const pieces = [
    word("m", "MOTE", [0, 0]), word("i1", "IS", [1, 0]), word("c", "CONTROL", [2, 0]),
    word("b", "BOX", [0, 1]), word("i2", "IS", [1, 1]), word("p", "PUSH", [2, 1]),
    object("player", "MOTE", [0, 3]), object("box", "BOX", [1, 3])
  ];
  assert.deepEqual(at(step(resolveWorld(pieces), "R", board), "box"), [2, 3]);
  const broken = resolveWorld(pieces.map(piece => piece.id === "p" ? { ...piece, at: [3, 1] } : piece));
  assert.deepEqual(at(step(broken, "R", board), "box"), [1, 3]);
  const dual = resolveWorld([...pieces, word("b2", "BOX", [0, 2]), word("i3", "IS", [1, 2]), word("stop", "BLOCK", [2, 2])]);
  assert.deepEqual(at(step(dual, "R", board), "box"), [2, 3]);
  assert.deepEqual(move({ width: 2, height: 4 }, dual, "right"), { ok: false, reason: "edge" });
});

test("CASE 001 keeps the same five walls while applying the prior and next rule at the correct turns", () => {
  const initial = start(case001).world;
  assert.deepEqual(["U", "L", "R"].map(letter => move(case001, initial, directions[letter]).reason), ["blocked", "blocked", "edge"]);
  const before = replay("D");
  const extraWall = resolveWorld([...before.pieces, object("extra", "WALL", [4, 2])]);
  assert.deepEqual(move(case001, extraWall, "left"), { ok: false, reason: "blocked" });
  const after = step(before, "L");
  const wallObjects = world => world.pieces.filter(piece => piece.noun === "WALL");
  assert.equal(wallObjects(after).length, 5);
  assert.deepEqual(wallObjects(after), wallObjects(before));
  for (const wall of wallObjects(after)) {
    assert.equal(before.attributes[wall.noun].has("BLOCK"), true);
    assert.equal(after.attributes[wall.noun].has("BLOCK"), false);
  }
  assert.deepEqual(at(step(after, "L"), "block-word"), [3, 2]);
});

test("two shortest solutions and the hidden solution without BLOCK entering a wall all work", () => {
  const initial = start(case001).world;
  const shortest = [];
  function find(world, path = "") {
    if (world.won) { shortest.push(path); return; }
    if (path.length >= 5) return;
    for (const [letter, direction] of Object.entries(directions)) {
      const result = move(case001, world, direction);
      if (result.ok) find(result.world, path + letter);
    }
  }
  find(initial);
  assert.deepEqual(shortest.sort(), ["DLLLU", "DLLUL"]);
  let world = initial;
  for (const letter of "DLRULLL") {
    world = step(world, letter);
    assert.equal(walls.has(cellKey(at(world, "block-word"))), false);
  }
  assert.equal(world.won, true);
  assert.deepEqual(move(case001, world, "up"), { ok: false, reason: "won" });
});

test("the real history clears win, restores rules, preserves redo on invalid moves, and clears it on a new branch", () => {
  const won = history("DLLUL");
  const s4 = act(case001, won, { type: "undo" });
  assert.equal(s4.world.won, false);
  const s3 = act(case001, s4, { type: "undo" });
  assert.deepEqual(at(s3.world, "mote"), [4, 2]);
  assert.deepEqual(act(case001, s3, { type: "redo" }).world, s4.world);
  const failed = act(case001, s3, action("D"));
  assert.strictEqual(failed.past, s3.past);
  assert.strictEqual(failed.future, s3.future);
  assert.deepEqual(act(case001, failed, { type: "redo" }).world, s4.world);
  const fork = act(case001, s3, action("L"));
  assert.deepEqual(fork.future, []);
  assert.equal(act(case001, fork, action("U")).world.won, true);
  const s1 = act(case001, history("DL"), { type: "undo" });
  assert.deepEqual(at(s1.world, "block-word"), [5, 2]);
  assert.equal(s1.world.attributes.WALL.has("BLOCK"), true);
  assert.equal(s1.formed.some(rule => rule.noun === "WALL" && rule.property === "BLOCK"), true);
  assert.deepEqual(act(case001, act(case001, s1, action("D")), { type: "undo" }).world, start(case001).world);
  const fresh = act(case001, won, { type: "restart" });
  assert.deepEqual([fresh.world, fresh.past, fresh.future], [start(case001).world, [], []]);
});

test("rule restoration never ejects an occupant, but a wall still blocks entry to a word's cell", () => {
  const moteInside = replay("DLLRRUULLRRDLL");
  assert.deepEqual(at(moteInside, "mote"), [4, 1]);
  assert.equal(moteInside.attributes.WALL.has("BLOCK"), true);
  const outside = step(moteInside, "R");
  assert.deepEqual(at(outside, "mote"), [5, 1]);
  assert.deepEqual(move(case001, outside, "left"), { ok: false, reason: "blocked" });

  const wordInside = replay("DLLRRULLRRULLRDDL");
  assert.deepEqual(at(wordInside, "block-word"), [3, 2]);
  assert.equal(wordInside.attributes.WALL.has("BLOCK"), true);
  const emptyLanding = resolveWorld(wordInside.pieces.filter(piece => piece.id !== "wall-4"));
  assert.deepEqual(move(case001, emptyLanding, "left"), { ok: false, reason: "blocked" });
  const noObstruction = resolveWorld(emptyLanding.pieces.filter(piece => piece.id !== "wall-5"));
  assert.deepEqual(at(step(noObstruction, "L"), "block-word"), [2, 2]);
});

test("the engine's CASE 001 state graph has no shortcuts or unsolvable states", () => {
  function graph(allow) {
    const initial = start(case001).world;
    const key = world => world.pieces.map(piece => cellKey(piece.at)).join("|");
    const seen = new Map([[key(initial), 0]]);
    const states = [initial], predecessors = [[]], wins = [];
    for (let i = 0; i < states.length; i++) {
      const world = states[i];
      if (world.won) { wins.push(i); continue; }
      for (const direction of Object.values(directions)) {
        const candidate = move(case001, world, direction);
        if (!candidate.ok || !allow(candidate.world)) continue;
        const hash = key(candidate.world);
        if (!seen.has(hash)) {
          seen.set(hash, states.length);
          states.push(candidate.world);
          predecessors.push([]);
        }
        predecessors[seen.get(hash)].push(i);
      }
    }
    const reached = new Set(wins);
    const queue = [...wins];
    for (let i = 0; i < queue.length; i++) {
      for (const source of predecessors[queue[i]]) if (!reached.has(source)) {
        reached.add(source);
        queue.push(source);
      }
    }
    return [states.length, wins.length, reached.size];
  }
  assert.deepEqual(graph(() => true), [4251, 351, 4251]);
  assert.deepEqual(graph(world => cellKey(at(world, "block-word")) === "5,2"), [2, 0, 0]);
  assert.deepEqual(graph(world => world.attributes.WALL.has("BLOCK")), [2, 0, 0]);
  assert.deepEqual(graph(world => !walls.has(cellKey(at(world, "mote")))), [18, 0, 0]);
  assert.deepEqual(graph(world => !walls.has(cellKey(at(world, "block-word")))), [970, 104, 970]);
});
