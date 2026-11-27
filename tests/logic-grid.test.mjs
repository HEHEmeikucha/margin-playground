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
const output = mkdtempSync(join(tmpdir(), "margin-logic-grid-"));
let engine, case001, checkAnswer;
try {
  execFileSync(process.execPath, [
    join(typescript, "bin/tsc"), "--ignoreConfig", "--module", "node16", "--target", "es2022",
    "--strict", "--skipLibCheck", "--outDir", output,
    fileURLToPath(new URL("../src/experiments/logic-grid/case-001.ts", import.meta.url))
  ], { stdio: "inherit" });
  engine = require(join(output, "engine.js"));
  ({ case001 } = require(join(output, "case-001.js")));
  ({ checkAnswer } = require(join(output, "answer.js")));
} finally {
  rmSync(output, { recursive: true, force: true });
}

const { makeBoard, newWorkbench, edit, undo, redo, measure, manualSources } = engine;
const board = makeBoard(case001.categories, case001.base);
const { key } = board;
const expected = [["lin", "kitchen", "watch"], ["zhou", "balcony", "key"], ["chen", "library", "envelope"]];
const other = [["lin", "balcony", "key"], ["zhou", "library", "envelope"], ["chen", "kitchen", "watch"]];
const oldClues = [...case001.clues.slice(0, 4), { a: "zhou", b: "watch", mark: "no" }];
const yes = (a, b) => ({ a, b, mark: "yes" });
const no = (a, b) => ({ a, b, mark: "no" });

function permutations(values) {
  if (!values.length) return [[]];
  return values.flatMap((value, i) => permutations(values.filter((_, j) => j !== i)).map(rest => [value, ...rest]));
}

// Offline only: fix the person order and enumerate the two other categories.
const [people, places, objects] = case001.categories.map(group => group.entities.map(({ id }) => id));
const assignments = permutations(places).flatMap(locations => permutations(objects)
  .map(items => people.map((person, i) => [person, locations[i], items[i]])));
const solve = clues => assignments.filter(rows => clues.every(({ a, b, mark }) =>
  rows.some(row => row.includes(a) && row.includes(b)) === (mark === "yes")));

function place(state, a, b, tool = "yes") {
  const result = edit(board, state, key(a, b), tool);
  assert.equal(result.kind, "edited", `${a} / ${b}: ${tool}`);
  return result.state;
}

test("CASE 001 has one bilingual solution, the old clue set has two, and a contradiction has none", () => {
  assert.equal(new Set(case001.clues.map(clue => clue.id)).size, 5);
  for (const clue of case001.clues) {
    assert.equal(clue.text.length, 2);
    assert.ok(clue.text.every(text => text.trim()));
    assert.ok(board.cells.has(key(clue.a, clue.b)));
  }
  assert.equal(assignments.length, 36);
  assert.deepEqual(solve(case001.clues), [expected]);
  assert.deepEqual(solve(oldClues), [expected, other]);
  assert.deepEqual(solve([...case001.clues, no("balcony", "key")]), []);
});

test("each inferred step follows from its cited premises rather than the full clue set", () => {
  const [c1, c2, c3, c4, c5] = case001.clues;
  const kitchenWatch = yes("kitchen", "watch");
  const linNotBalcony = no("lin", "balcony");
  const linKitchen = yes("lin", "kitchen");
  const chenLibrary = yes("chen", "library");
  const zhouBalcony = yes("zhou", "balcony");
  const steps = [
    [[c2, c4], kitchenWatch],
    [[c2, c5], linNotBalcony],
    [[c1, linNotBalcony], linKitchen],
    [[c3, linKitchen], chenLibrary],
    [[linKitchen, chenLibrary], zhouBalcony],
    [[linKitchen, kitchenWatch], yes("lin", "watch")],
    [[chenLibrary, c4], yes("chen", "envelope")],
    [[zhouBalcony, c2], yes("zhou", "key")]
  ];
  for (const [premises, result] of steps) {
    assert.ok(solve(premises).length);
    assert.equal(solve([...premises, { ...result, mark: result.mark === "yes" ? "no" : "yes" }]).length, 0);
  }
});

test("manual states toggle, row and column marks link to their source, and automatic cells inspect", () => {
  const empty = newWorkbench();
  assert.equal(empty.current.grid.size, 0);
  assert.equal(key("library", "lin"), key("lin", "library"));
  const marked = place(empty, "lin", "kitchen");
  assert.equal(marked.current.grid.size, 5);
  assert.equal(marked.current.grid.get(key("lin", "library")).source.rule, "row");
  assert.equal(marked.current.grid.get(key("chen", "kitchen")).source.rule, "column");
  assert.deepEqual(manualSources(marked.current.grid, key("lin", "library")), [key("lin", "kitchen")]);
  for (const tool of ["yes", "no", "clear"]) {
    assert.deepEqual(edit(board, marked, key("lin", "library"), tool), { kind: "inspect", state: marked });
  }
  assert.equal(place(marked, "lin", "kitchen").current.grid.size, 0);
  assert.equal(place(marked, "lin", "kitchen", "clear").current.grid.size, 0);
});

test("last remaining candidate stays unknown and supports manual confirmation", () => {
  const state = place(place(newWorkbench(), "balcony", "key"), "library", "envelope");
  assert.equal(state.current.grid.has(key("kitchen", "watch")), false);
  assert.equal(place(state, "kitchen", "watch").current.grid.get(key("kitchen", "watch")).source.rule, "manual");
});

test("negative facts are not propagated across matrices", () => {
  const state = place(place(newWorkbench(), "balcony", "key"), "lin", "key", "no");
  assert.equal(state.current.grid.has(key("lin", "balcony")), false);
  assert.equal(place(state, "lin", "balcony", "no").current.grid.get(key("lin", "balcony")).source.rule, "manual");
});

test("positive propagation and progress return to the prior snapshot on undo", () => {
  const state = place(place(newWorkbench(), "lin", "kitchen"), "lin", "watch");
  assert.equal(state.current.grid.get(key("watch", "kitchen")).source.rule, "link");
  assert.deepEqual(manualSources(state.current.grid, key("watch", "kitchen")), [key("lin", "kitchen"), key("lin", "watch")]);
  assert.equal(place(state, "lin", "kitchen", "clear").current.grid.has(key("kitchen", "watch")), false);
  assert.equal(undo(state).current.grid.has(key("kitchen", "watch")), false);
  const offBase = place(newWorkbench(), "balcony", "key");
  assert.equal(measure(board, offBase.current.grid).confirmed, 0);
  const linked = place(offBase, "zhou", "balcony");
  assert.equal(measure(board, linked.current.grid).confirmed, 2);
  assert.equal(measure(board, undo(linked).current.grid).confirmed, 0);
  const partial = place(place(place(newWorkbench(), "lin", "kitchen"), "zhou", "balcony"), "lin", "watch");
  assert.deepEqual([measure(board, partial.current.grid).confirmed, measure(board, partial.current.grid).total], [3, 6]);
});

test("removing one of two independent sources preserves the exclusion and uses a surviving explanation", () => {
  for (const [first, second] of [[["chen", "library"], ["lin", "kitchen"]], [["lin", "kitchen"], ["chen", "library"]]]) {
    const state = place(place(newWorkbench(), ...first), ...second);
    const target = key("lin", "library");
    const remaining = undo(state);
    assert.equal(remaining.current.grid.get(target).mark, "no");
    assert.deepEqual(manualSources(remaining.current.grid, target), [key(...first)]);
    assert.equal(undo(remaining).current.grid.has(target), false);
    assert.deepEqual(redo(remaining).current.grid, state.current.grid);
    const clearedFirst = place(state, ...first, "clear");
    assert.deepEqual(manualSources(clearedFirst.current.grid, target), [key(...second)]);
    assert.equal(redo(clearedFirst), clearedFirst);
  }
});

test("edits that exhaust a line, confirm exclusive matches or contradict a link are rejected atomically", () => {
  const partial = place(place(newWorkbench(), "lin", "balcony", "no"), "lin", "library", "no");
  const emptyLine = edit(board, partial, key("lin", "kitchen"), "no");
  assert.equal(emptyLine.conflict.kind, "empty");
  assert.equal(emptyLine.state, partial);
  const confirmed = place(place(newWorkbench(), "lin", "library", "no"), "lin", "kitchen");
  const exclusive = edit(board, confirmed, key("lin", "library"), "yes");
  assert.equal(exclusive.conflict.kind, "exclusive");
  assert.equal(exclusive.state, confirmed);
  const negative = place(place(newWorkbench(), "kitchen", "watch", "no"), "lin", "kitchen");
  const forced = edit(board, negative, key("lin", "watch"), "yes");
  assert.equal(forced.conflict.kind, "opposite");
  assert.equal(forced.state, negative);
});

test("the authored path works in the engine; a different complete arrangement only fails on checking", () => {
  let state = newWorkbench();
  assert.equal(checkAnswer(board, state.current.grid, case001.clues).kind, "incomplete");
  for (const clue of [...case001.clues, yes("kitchen", "watch"), no("lin", "balcony"),
    yes("lin", "kitchen"), yes("chen", "library"), yes("zhou", "balcony")]) {
    state = place(state, clue.a, clue.b, clue.mark);
  }
  assert.deepEqual(checkAnswer(board, state.current.grid, case001.clues), { kind: "correct", rows: expected });
  const wrong = other.reduce((current, [a, b, c]) => place(place(current, a, b), a, c), newWorkbench());
  assert.deepEqual(checkAnswer(board, wrong.current.grid, case001.clues), { kind: "incorrect" });
});
