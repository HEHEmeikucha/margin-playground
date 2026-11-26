import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const quizDirectory = fileURLToPath(new URL("../src/experiments/seven-sins/", import.meta.url));
const sourceDirectory = fileURLToPath(new URL("../src/", import.meta.url));
const typescript = dirname(require.resolve("typescript/package.json"));
const output = mkdtempSync(join(tmpdir(), "margin-test-002-"));
let model, storageModule, bank, presentation, shareCard, localeModule;
try {
  execFileSync(process.execPath, [
    join(typescript, "bin/tsc"), "--ignoreConfig", "--module", "node16",
    "--target", "es2022", "--strict", "--skipLibCheck", "--rootDir", sourceDirectory,
    "--outDir", output, join(quizDirectory, "storage.ts"), join(quizDirectory, "share-card.ts")
  ], { stdio: "inherit" });
  const compiledQuiz = join(output, "experiments", "seven-sins");
  model = require(join(compiledQuiz, "model.js"));
  storageModule = require(join(compiledQuiz, "storage.js"));
  bank = require(join(compiledQuiz, "question-bank.js"));
  presentation = require(join(compiledQuiz, "presentation.js"));
  shareCard = require(join(compiledQuiz, "share-card.js"));
  localeModule = require(join(output, "lib", "locale.js"));
} finally {
  rmSync(output, { recursive: true, force: true });
}
const {
  buildResult, classifyPair, closingText, describeDimension, describeFacets, describePair, dimensionIds, dimensions, facetObservation,
  getArchetype, getDimension, macroDescriptions, makeQuestionOrder, pairs, questions, questionsById, scoreQuiz, scoreLevel, sinIds, virtueIds
} = model;
const { contexts, dimensionFacets, facetIds } = bank;
const { clearSavedQuiz, emptyQuiz, legacyStorageKey, newDraft, readLegacyQuiz, readSavedQuiz, saveQuiz, storageKey } = storageModule;

const completedAt = "2026-11-26T07:00:00.000Z";
const answersFrom = pick => Object.fromEntries(questions.map(q => [q.id, pick(q)]));
const rawAnswer = (q, keyed) => q.reverseScored ? 6 - keyed : keyed;
const uniformAnswers = keyed => answersFrom(q => rawAnswer(q, keyed));
const pairOf = q => pairs.findIndex(pair => pair.includes(q.dimensionId));

test("edition counterparts preserve detail slugs, archive anchors and query strings", () => {
  const { localizedPath, editionMetadata } = localeModule;
  for (const path of ["/", "/lab", "/ideas", "/play/seven-sins-seven-virtues", "/lab#archive-word-playground", "/?note=1#experiments"]) {
    const english = localizedPath("en", path);
    assert.ok(english.startsWith("/en"));
    assert.equal(localizedPath("en", english), english);
    assert.equal(localizedPath("zh-CN", english), path);
  }
  assert.equal(localizedPath("en", "/"), "/en");
  assert.equal(localizedPath("en", "#top"), "#top");
  assert.equal(localizedPath("en", "//example.org/x"), "//example.org/x");
  const path = "/play/seven-sins-seven-virtues";
  assert.deepEqual(editionMetadata("en", path, "Title", "Description").alternates, {
    canonical: `/en${path}`,
    languages: { "zh-CN": path, en: `/en${path}`, "x-default": path }
  });
});

test("both quiz editions show all questions and facets using identical IDs, answer values and scores", () => {
  const zh = presentation.makeQuizEdition("zh-CN");
  const en = presentation.makeQuizEdition("en");
  const han = /[\p{Script=Han}]/u;
  const translations = questions.map(question => en.question(question));
  assert.equal(new Set(translations).size, 56);
  assert.ok(translations.every(text => text.length >= 20 && !han.test(text)));
  assert.ok(questions.every(question => zh.question(question) === question.text));
  assert.deepEqual(zh.options.map(([value]) => value), en.options.map(([value]) => value));

  for (const response of [uniformAnswers(1), uniformAnswers(5), answersFrom(q => rawAnswer(q, ["P", "K", "GL"].includes(q.dimensionId) ? 4 : 3))]) {
    const report = buildResult(response, completedAt);
    assert.equal(Object.values(report.scores).length, 14);
    for (const id of dimensionIds) {
      const facets = en.facets(id, report.facetScores[id]);
      assert.deepEqual(facets.map(f => [f.id, f.score]), zh.facets(id, report.facetScores[id]).map(f => [f.id, f.score]));
      assert.ok(facets.every(({ name, cue }) => name.length && cue.length && !han.test(name + cue)));
      assert.ok(Object.values(en.traitNotes(id, report.scores[id])).every(text => text.length && !han.test(text)));
    }
    for (const pair of report.pairAnalysis) {
      assert.ok(!han.test(JSON.stringify(en.pair(pair))));
      assert.equal(pair.sinScore, report.scores[pair.sin]);
      assert.equal(pair.virtueScore, report.scores[pair.virtue]);
    }
    assert.ok(!han.test(JSON.stringify(en.archetype(report)) + en.closing(report)));
    const enSummary = shareCard.shareSummary(report, "en");
    assert.ok(enSummary.includes(en.title));
    assert.ok(!han.test(enSummary));
    assert.ok(han.test(shareCard.shareSummary(report)));
    assert.deepEqual({ scores: report.scores, facetScores: report.facetScores }, scoreQuiz(response));
  }
});

function scoresFromCounts(S, V) {
  const high = new Set([...sinIds.slice(0, S), ...virtueIds.slice(0, V)]);
  return scoreQuiz(answersFrom(q => rawAnswer(q, high.has(q.dimensionId) ? 4 : 3))).scores;
}

test("56 unique questions are mapped to 28 named facets and cover eight planned contexts", () => {
  assert.equal(questionsById.size, 56);
  assert.equal(questions.length, 56);
  const normalizeText = text => text.replace(/[\p{Punctuation}\s]/gu, "");
  assert.equal(new Set(questions.map(q => normalizeText(q.text))).size, 56);
  assert.deepEqual(new Set(questions.map(q => q.context)), new Set(contexts));
  assert.equal(Object.keys(dimensions).length, 14);
  const names = new Set();
  for (const id of dimensionIds) {
    const items = questions.filter(q => q.dimensionId === id);
    assert.equal(items.length, 4);
    assert.equal(new Set(items.map(q => q.context)).size, 4);
    for (const facetId of facetIds) {
      assert.equal(items.filter(q => q.facetId === facetId).length, 2);
      names.add(dimensionFacets[id][facetId].name);
    }
    assert.equal(getDimension(id).category, sinIds.includes(id) ? "sin" : "virtue");
  }
  assert.equal(names.size, 28);
  assert(questions.some(q => q.reverseScored));
  assert(questions.some(q => !q.reverseScored));
});

test("allows every facet and both sides of all pairs to be high, low, or middle together", () => {
  for (const [keyed, expected, state] of [[5, 100, "双向并存"], [1, 0, "低显著度"], [3, 50, "中间状态"]]) {
    const result = buildResult(uniformAnswers(keyed), completedAt);
    assert.deepEqual(Object.values(result.scores), Array(14).fill(expected));
    assert.deepEqual(Object.values(result.facetScores).flatMap(Object.values), Array(28).fill(expected));
    assert.deepEqual(result.pairAnalysis.map(pair => pair.state), Array(7).fill(state));
  }
  assert.throws(() => scoreQuiz({}), /Missing or invalid answer/);
  assert.throws(() => scoreQuiz({ ...uniformAnswers(3), "P-A1": 6 }), /P-A1/);
});

test("changing any one of 56 answers affects only its own facet and dimension", () => {
  const midpoint = uniformAnswers(3);
  const baseline = scoreQuiz(midpoint);
  for (const item of questions) {
    const { dimensionId, facetId } = item;
    assert.deepEqual(scoreQuiz({ ...midpoint, [item.id]: rawAnswer(item, 5) }), {
      scores: { ...baseline.scores, [dimensionId]: 63 },
      facetScores: {
        ...baseline.facetScores, [dimensionId]: { ...baseline.facetScores[dimensionId], [facetId]: 75 }
      }
    });
  }
});

test("normalizes and rounds each facet before equal-weight aggregation", () => {
  const normalizedBySum = [0, 13, 25, 38, 50, 63, 75, 88, 100];
  const midpoint = uniformAnswers(3);
  for (const id of dimensionIds) for (const facetId of facetIds) {
    const items = questions.filter(q => q.dimensionId === id && q.facetId === facetId);
    for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) {
      const answers = { ...midpoint, [items[0].id]: rawAnswer(items[0], a), [items[1].id]: rawAnswer(items[1], b) };
      const result = scoreQuiz(answers);
      const expected = normalizedBySum[a + b - 2];
      assert.equal(result.facetScores[id][facetId], expected);
      assert.equal(result.scores[id], Math.round((50 + expected) / 2));
    }
  }
  const rounded = scoreQuiz({ ...midpoint, "P-A1": 2, "P-B1": 4 });
  assert.deepEqual(rounded.facetScores.P, { A: 38, B: 63 });
  assert.equal(rounded.scores.P, 51);
  assert.deepEqual([39, 40, 59, 60, 79, 80].map(n => scoreLevel(n).level), ["low", "moderate", "moderate", "visible", "visible", "strong"]);
});

test("all 64 attainable S/V count pairs match exactly one macro type", () => {
  const tally = {};
  for (let S = 0; S <= 7; S++) for (let V = 0; V <= 7; V++) {
    const expected = [
      [S >= 2 && V >= 2, "双向并存型"],
      [S >= 2 && V <= 1, "欲望侧突出型"],
      [V >= 2 && S <= 1, "美德资源突出型"],
      [S === 1 && V === 1, "多维交织型"],
      [S + V <= 1, "均衡探索型"]
    ].filter(([matches]) => matches).map(([, name]) => name);
    assert.equal(expected.length, 1, `${S}/${V}`);
    const actual = getArchetype(scoresFromCounts(S, V));
    assert.deepEqual([actual.S, actual.V, actual.type], [S, V, expected[0]]);
    assert(macroDescriptions[actual.type]);
    tally[actual.type] = (tally[actual.type] ?? 0) + 1;
  }
  assert.deepEqual(tally, { 双向并存型: 36, 欲望侧突出型: 12, 美德资源突出型: 12, 多维交织型: 1, 均衡探索型: 3 });
});

test("pair regions use both axes independently at exact thresholds, not the difference", () => {
  const baseline = scoresFromCounts(0, 0);
  assert.equal(getArchetype({ ...baseline, W: 65, PA: 65 }).type, "多维交织型");
  assert.equal(getArchetype({ ...baseline, W: 64, PA: 65 }).type, "均衡探索型");
  assert.equal(getArchetype({ ...baseline, W: 65, PA: 64 }).type, "均衡探索型");
  assert.deepEqual([[65, 65], [65, 39], [39, 65], [39, 39], [65, 40], [40, 65], [64, 39]].map(
    ([s, v]) => classifyPair(s, v)
  ), ["双向并存", "欲望侧突出", "调节资源突出", "低显著度", "中间状态", "中间状态", "中间状态"]);
  assert.equal(classifyPair(80, 75), "双向并存");
  assert.equal(classifyPair(80, 20), "欲望侧突出");
  assert.equal(classifyPair(45, 40), "中间状态"); // Same difference as 80/75.
});

test("shuffled ordering stays complete, covers all dimensions per round, and avoids adjacent pairs", () => {
  let seed = 13;
  const sample = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
  const orders = new Set();
  for (let i = 0; i < 64; i++) {
    const order = makeQuestionOrder(sample);
    orders.add(order.join("|"));
    assert.deepEqual([...order].sort(), [...questionsById.keys()].sort());
    for (let start = 0; start < order.length; start += 14) {
      assert.equal(new Set(order.slice(start, start + 14).map(id => questionsById.get(id).dimensionId)).size, 14);
    }
    for (let j = 1; j < order.length; j++) {
      assert.notEqual(pairOf(questionsById.get(order[j - 1])), pairOf(questionsById.get(order[j])));
    }
  }
  assert.equal(orders.size, 64);
});

test("report retains all seven coordinates and derives profile and facet text from answers", () => {
  const answers = answersFrom(q => rawAnswer(q, q.dimensionId === "PA" ? 5 :
    q.dimensionId === "LU" ? q.facetId === "A" ? 5 : 4 : q.dimensionId === "CH" ? 1 : 3));
  const result = buildResult(answers, completedAt);
  assert.deepEqual(result, buildResult(answers, completedAt));
  assert.deepEqual([result.archetype.sin, result.archetype.virtue], ["LU", "PA"]);
  const { scores, facetScores } = scoreQuiz(answers);
  assert.deepEqual(result.scores, scores);
  assert.deepEqual(result.facetScores, facetScores);
  assert.deepEqual(result.pairAnalysis, pairs.map(([sin, virtue]) => ({
    sin, virtue, sinScore: scores[sin], virtueScore: scores[virtue], state: classifyPair(scores[sin], scores[virtue])
  })));
  assert.deepEqual(result.pairAnalysis.at(-1), { sin: "LU", virtue: "CH", sinScore: 88, virtueScore: 0, state: "欲望侧突出" });
  assert.notEqual(describePair("LU", "双向并存"), describePair("LU", "欲望侧突出"));
  assert.notEqual(describePair("P", "双向并存"), describePair("LU", "双向并存"));
  assert.match(closingText(result), /色欲 88 分.*傲慢 50 分.*耐心 100 分.*谦逊 50 分.*新鲜吸引敏感度.*关注与刺激追逐/);
  assert.match(facetObservation("P", { A: 25, B: 100 }), /「对认可的需求」比「自我重要感」得分高/);
  for (const id of dimensionIds) {
    assert.deepEqual(describeFacets(id, { A: 13, B: 88 }).map(({ score }) => score), [13, 88]);
    assert.notEqual(describeDimension(id, 0).positive, describeDimension(id, 100).positive);
    assert.notEqual(describeDimension(id, 0).caution, describeDimension(id, 100).caution);
  }
});

function memoryStorage() {
  const storage = new Map();
  return {
    getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key)
  };
}

test("V2 storage keeps draft order and rederives scores, facets and pair results", () => {
  const storage = memoryStorage();
  const draft = newDraft();
  draft.answers[draft.order[0]] = 4;
  draft.index = 1;
  const last = buildResult(uniformAnswers(3), completedAt);
  saveQuiz(storage, { draft, last });
  assert.deepEqual(readSavedQuiz(storage), { draft, last });
  saveQuiz(storage, { draft, last: { ...last, scores: {}, facetScores: {}, pairAnalysis: [] } });
  assert.deepEqual(readSavedQuiz(storage).last, last);
  saveQuiz(storage, { draft: { ...draft, order: Array(56).fill("P-A1") }, last });
  assert.throws(() => readSavedQuiz(storage), /Invalid saved question position or order/);
  saveQuiz(storage, { draft: null, last: { ...last, answers: { "P-A1": 4 } } });
  assert.throws(() => readSavedQuiz(storage), /Missing or invalid answer/);
  storage.setItem(storageKey, "{");
  assert.throws(() => readSavedQuiz(storage), SyntaxError);
});

test("V1 data is never reused by V2, remains readable separately, and is cleared only on explicit reset", () => {
  const storage = memoryStorage();
  storage.setItem("other-work", "keep");
  const answers = Object.fromEntries(dimensionIds.flatMap(id => [1, 2, 3, 4].map(n => [`${id}${n}`, 3])));
  Object.assign(answers, { P1: 5, P2: 4, P3: 2, P4: 3 });
  const old = JSON.stringify({ version: 1, draft: { order: ["P1"] }, last: {
    testId: "MARGIN-TEST-002", questionOrderVersion: 1, answers
  } });
  storage.setItem(legacyStorageKey, old);
  assert.deepEqual(readSavedQuiz(storage), emptyQuiz);
  assert.deepEqual(readLegacyQuiz(storage), { hasDraft: true, scores: { ...scoreQuiz(uniformAnswers(3)).scores, P: 75 } });
  storage.setItem(storageKey, old);
  assert.throws(() => readSavedQuiz(storage), /Invalid saved version/);
  saveQuiz(storage, { draft: newDraft(), last: null });
  assert.equal(storage.getItem(legacyStorageKey), old);
  assert(readSavedQuiz(storage).draft);
  clearSavedQuiz(storage);
  assert.equal(storage.getItem(legacyStorageKey), null);
  assert.equal(storage.getItem(storageKey), null);
  assert.equal(storage.getItem("other-work"), "keep");
});
