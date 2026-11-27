import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const source = fileURLToPath(new URL("../src/experiments/the-archive/", import.meta.url));
const output = mkdtempSync(join(tmpdir(), "margin-archive-"));
let content, engine, saves;
try {
  execFileSync(process.execPath, [
    join(dirname(require.resolve("typescript/package.json")), "bin/tsc"), "--ignoreConfig",
    "--module", "node16", "--target", "es2022", "--strict", "--skipLibCheck",
    "--rootDir", source, "--outDir", output, join(source, "storage.ts")
  ], { stdio: "inherit" });
  content = require(join(output, "case-001.js"));
  engine = require(join(output, "investigation.js"));
  saves = require(join(output, "storage.js"));
} finally {
  rmSync(output, { recursive: true, force: true });
}
const { dossiers, interviews, keyRelations, answerOptions, caseFile, rooms } = content;
const { canAsk, canRead, canSubmit, investigate, interviewComplete, matchingRelation, newInvestigation, pairKey, reportFor } = engine;

function apply(state, action) {
  const next = investigate(state, action);
  assert.ok(next, JSON.stringify(action));
  return next;
}

function openCase() {
  return apply(newInvestigation(), { kind: "start" });
}

function walkCase() {
  let state = openCase();
  for (const room of Object.keys(rooms)) {
    state = apply(state, { kind: "visit", room });
    for (const dossier of dossiers.filter(d => d.room === room && !d.interview)) {
      state = apply(state, { kind: "read", id: dossier.id });
      state = apply(state, { kind: "save", id: dossier.id });
      state = apply(state, { kind: "board", id: dossier.id });
    }
  }
  for (const person of Object.keys(interviews)) {
    for (const question of interviews[person]) {
      state = apply(state, { kind: "ask", id: question.id, mode: question.exhibit ? "shown" : "asked" });
    }
    assert.ok(interviewComplete(state, person));
  }
  return state;
}

test("CASE 001 has 16 readable bilingual records, 5 places, 4 interviews and a consistent timeline", () => {
  const state = walkCase();
  assert.equal(state.discovered.length, 16);
  assert.equal(new Set(state.discovered).size, 16);
  assert.equal(state.visited.length, 5);
  assert.equal(caseFile.core.length, 5);
  assert.equal(keyRelations.length, 4);
  assert.deepEqual(caseFile.timeline.map(entry => entry.time),
    ["17:20", "17:35", "17:46", "17:52", "17:58", "18:03–18:05", "18:10", "18:35"]);
  for (const { refs, time } of caseFile.timeline) {
    const primary = dossiers.find(d => d.id === refs[0]);
    assert.ok(primary);
    const eventTime = refs[0] === "E-002" ? primary.text[0][1].match(/\d\d:\d\d/)?.[0] : primary.time;
    assert.equal(time.split("–")[0], eventTime);
    for (const ref of refs) assert.ok(state.discovered.includes(ref));
  }
  for (const dossier of dossiers) {
    assert.ok(dossier.title.every(Boolean) && dossier.source.every(Boolean) && dossier.text.length >= 2);
    assert.ok(dossier.text.every(copy => copy.every(Boolean)));
  }
});

test("rooms may be visited in any order, but records and exhibit responses have prerequisites", () => {
  let state = openCase();
  state = apply(state, { kind: "visit", room: "repair" });
  assert.equal(canRead(state, "D-003"), false);
  assert.equal(investigate(state, { kind: "read", id: "D-001" }), null);
  state = apply(state, { kind: "visit", room: "reading" });
  assert.equal(canRead(state, "E-003"), false);
  assert.equal(canAsk(state, interviews.zhou.at(-1), "shown"), false);
  assert.equal(investigate(state, { kind: "ask", id: "zhou-door", mode: "asked" }), null);
  state = apply(state, { kind: "ask", id: "zhou-day", mode: "asked" });
  assert.equal(canRead(state, "E-003"), true);
  assert.equal(investigate(state, { kind: "ask", id: "zhou-show", mode: "shown" }), null);
});

test("edges are unordered, type-sensitive, editable and removed with their evidence", () => {
  let state = walkCase();
  const [relation] = keyRelations;
  const connection = { a: relation.b, b: relation.a, type: "motive" };
  state = apply(state, { kind: "connect", connection });
  assert.equal(matchingRelation(connection), undefined);
  state = apply(state, { kind: "connect", connection: { ...connection, type: relation.type } });
  assert.equal(state.connections.length, 1);
  assert.equal(pairKey(state.connections[0]), pairKey(relation));
  assert.equal(matchingRelation(state.connections[0]), relation);
  state = apply(state, { kind: "save", id: relation.a });
  assert.equal(state.connections.length, 0);
  assert.ok(!state.board.includes(relation.a));
});

test("two distinct collected exhibits unlock submission; wrong and uncertain answers remain valid", () => {
  let state = openCase();
  for (const id of ["A-002", "A-003"]) {
    state = apply(state, { kind: "read", id });
    state = apply(state, { kind: "save", id });
  }
  const answers = { suspect: "gu", location: "unknown", motive: "silence" };
  assert.equal(canSubmit(state, { answers, evidence: ["A-002"] }), false);
  assert.equal(canSubmit(state, { answers, evidence: ["A-002", "A-002"] }), false);
  assert.equal(canSubmit(state, { answers, evidence: ["A-002", "D-003"] }), false);
  assert.equal(canSubmit(state, { answers: { ...answers, suspect: "toString" }, evidence: ["A-002", "A-003"] }), false);
  const submission = { answers, evidence: ["A-002", "A-003"] };
  state = apply(state, { kind: "submit", submission });
  const report = reportFor(state, submission);
  assert.equal(report.score, 0);
  assert.equal(report.level, 3);
  assert.equal(report.missingCore.length, 5);
  assert.equal(report.unmatched.length, 4);
  assert.equal(investigate(state, { kind: "visit", room: "studio" }), null);
});

test("guessing the answers earns no reconstruction points; solving everything earns exactly 100", () => {
  const submission = { answers: caseFile.truth, evidence: ["A-001", "D-003"] };
  assert.equal(reportFor(openCase(), submission).score, 75);
  let state = walkCase();
  assert.equal(reportFor(state, submission).score, 80);
  for (const { a, b, type } of keyRelations) state = apply(state, { kind: "connect", connection: { a, b, type } });
  const report = reportFor(state, submission);
  assert.deepEqual(report.points, { answers: 75, relations: 20, core: 5 });
  assert.equal(report.score, 100);
  assert.equal(report.level, 0);
  assert.ok(Object.hasOwn(answerOptions.motive, caseFile.truth.motive));
});

test("versioned progress round-trips annotations, completed interviews, links, submission and derived score", () => {
  let state = walkCase();
  state = apply(state, { kind: "note", id: "A-001", value: "17:20, retain original photo" });
  state = apply(state, { kind: "category", id: "A-001", value: "scene" });
  state = apply(state, { kind: "important", id: "D-002" });
  for (const { a, b, type } of keyRelations) state = apply(state, { kind: "connect", connection: { a, b, type } });
  state = apply(state, { kind: "submit", submission: { answers: caseFile.truth, evidence: ["A-001", "D-003"] } });
  const raw = saves.serializeArchive(state);
  const envelope = JSON.parse(raw);
  assert.equal(envelope.caseId, caseFile.id);
  assert.equal(envelope.version, 1);
  assert.ok(!Number.isNaN(Date.parse(envelope.savedAt)));
  assert.equal(envelope.score, 100);
  assert.deepEqual(saves.parseArchive(raw), { ok: true, progress: state });
  assert.deepEqual(saves.parseArchive(saves.serializeArchive(newInvestigation())), { ok: true, progress: newInvestigation() });
  envelope.score = 0;
  const restored = saves.parseArchive(JSON.stringify(envelope));
  assert.equal(reportFor(restored.progress, restored.progress.submission).score, 100);
});

test("imports reject bad formats, wrong cases, unsupported versions and impossible progress", () => {
  const raw = saves.serializeArchive(walkCase());
  const change = fn => {
    const payload = JSON.parse(raw);
    fn(payload);
    return saves.parseArchive(JSON.stringify(payload));
  };
  for (const data of ["null", "{", " ".repeat(saves.maxSaveSize + 1)]) assert.deepEqual(saves.parseArchive(data), { ok: false, reason: "format" });
  assert.deepEqual(change(data => { data.version = -1; }), { ok: false, reason: "version" });
  assert.deepEqual(change(data => { data.caseId = "AR-999"; }), { ok: false, reason: "case" });
  for (const mutate of [
    data => { data.progress.discovered = ["D-003"]; },
    data => { data.progress.notes = { "A-001": "x".repeat(1201) }; },
    data => { data.progress.conversations["lin-day"] = "shown"; },
    data => { data.progress.board = []; data.progress.connections = [{ a: "A-001", b: "D-003", type: "time" }]; },
    data => { data.progress.submission = { answers: caseFile.truth, evidence: ["D-003", "D-003"] }; }
  ]) assert.deepEqual(change(mutate), { ok: false, reason: "format" });
});
