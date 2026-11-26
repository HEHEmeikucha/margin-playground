import { testConfig } from "./config";
import { buildResult, dimensionIds, isAnswer, makeQuestionOrder, questions, questionsById, type Answers, type QuizResult, type Scores } from "./model";

export const legacyStorageKey = `${testConfig.id}:state`;
export const storageKey = `${legacyStorageKey}:v${testConfig.questionOrderVersion}`;

export type Draft = {
  order: string[];
  answers: Answers;
  index: number;
  reviewing: boolean;
};

export type SavedQuiz = { draft: Draft | null; last: QuizResult | null };
export type LegacyQuiz = { hasDraft: boolean; scores: Scores | null };
export const emptyQuiz: SavedQuiz = { draft: null, last: null };

export function newDraft(): Draft {
  return { order: makeQuestionOrder(), answers: {}, index: 0, reviewing: false };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readAnswers(value: unknown): Answers {
  if (!isRecord(value)) throw new TypeError("Invalid answers");
  const answers: Answers = {};
  for (const [id, answer] of Object.entries(value)) {
    if (!questionsById.has(id) || !isAnswer(answer)) throw new TypeError("Invalid saved answer");
    answers[id] = answer;
  }
  return answers;
}

function readDraft(value: unknown): Draft {
  if (!isRecord(value)) throw new TypeError("Invalid draft");
  const { order, index, reviewing } = value;
  const answers = readAnswers(value.answers);
  if (!Array.isArray(order) || order.length !== questions.length || new Set(order).size !== questions.length ||
    !order.every((id): id is string => typeof id === "string" && questionsById.has(id)) ||
    typeof index !== "number" || !Number.isInteger(index) || index < 0 || index >= order.length ||
    typeof reviewing !== "boolean" || (reviewing && Object.keys(answers).length !== order.length)) {
    throw new TypeError("Invalid saved question position or order");
  }
  return { order, index, answers, reviewing };
}

export function readSavedQuiz(storage: Storage): SavedQuiz {
  const serialized = storage.getItem(storageKey);
  if (serialized === null) return emptyQuiz;
  const value: unknown = JSON.parse(serialized);
  if (!isRecord(value) || value.version !== testConfig.questionOrderVersion) throw new TypeError("Invalid saved version");
  const draft = value.draft === null ? null : readDraft(value.draft);
  if (value.last === null) return { draft, last: null };
  if (!isRecord(value.last) || value.last.testId !== testConfig.id ||
    value.last.questionOrderVersion !== testConfig.questionOrderVersion ||
    typeof value.last.completedAt !== "string" || !Number.isFinite(Date.parse(value.last.completedAt))) {
    throw new TypeError("Invalid saved result");
  }
  return { draft, last: buildResult(readAnswers(value.last.answers), value.last.completedAt) };
}

export function saveQuiz(storage: Storage, saved: SavedQuiz) {
  storage.setItem(storageKey, JSON.stringify({ version: testConfig.questionOrderVersion, ...saved }));
}

export function readLegacyQuiz(storage: Storage): LegacyQuiz | null {
  const serialized = storage.getItem(legacyStorageKey);
  if (serialized === null) return null;
  const value: unknown = JSON.parse(serialized);
  if (!isRecord(value) || value.version !== 1 || (value.draft !== null && !isRecord(value.draft))) {
    throw new TypeError("Invalid V1 quiz record");
  }
  const hasDraft = value.draft !== null;
  if (value.last === null) return hasDraft ? { hasDraft, scores: null } : null;
  if (!isRecord(value.last) || value.last.testId !== testConfig.id ||
    value.last.questionOrderVersion !== 1 || !isRecord(value.last.answers)) {
    throw new TypeError("Invalid V1 report");
  }
  const { answers } = value.last;
  // V1 keyed items 3 and 4 in reverse and rounded only after totaling four items.
  const scores = {} as Scores;
  for (const id of dimensionIds) {
    let sum = 0;
    for (let i = 1; i <= 4; i++) {
      const answer = answers[`${id}${i}`];
      if (!isAnswer(answer)) throw new TypeError(`Invalid V1 answer: ${id}${i}`);
      sum += i >= 3 ? 6 - answer : answer;
    }
    scores[id] = Math.round((sum - 4) / 16 * 100);
  }
  return { hasDraft, scores };
}

export function clearSavedQuiz(storage: Storage) {
  storage.removeItem(legacyStorageKey);
  storage.removeItem(storageKey);
}
