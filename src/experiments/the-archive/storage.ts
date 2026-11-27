import { answerOptions, caseFile, categories, relationTypes, rooms, type Category, type Room } from "./case-001";
import {
  answerKeys, canAsk, canRead, canSubmit, dossierById, noteLimit, pairKey, questionById, reportFor,
  type Answers, type Connection, type Conversation, type Investigation, type Submission
} from "./investigation";

const version = 1;
export const storageKey = `margin:the-archive:${caseFile.id}`;
export const maxSaveSize = 256_000;
export type LoadResult = { ok: true; progress: Investigation } | { ok: false; reason: "format" | "version" | "case" };

const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const member = <T extends string>(options: Record<T, unknown>, value: unknown): value is T =>
  typeof value === "string" && Object.hasOwn(options, value);
const stringArray = (value: unknown): value is string[] => Array.isArray(value)
  && value.every(item => typeof item === "string") && new Set(value).size === value.length;
const isRoom = (value: unknown): value is Room => member(rooms, value);
const isConnection = (value: unknown): value is Connection => record(value) && typeof value.a === "string"
  && typeof value.b === "string" && member(relationTypes, value.type);

function entries<T>(value: unknown, accept: (item: unknown, key: string) => item is T): Record<string, T> | null {
  if (!record(value)) return null;
  const pairs: [string, T][] = [];
  for (const [key, item] of Object.entries(value)) {
    if (!accept(item, key)) return null;
    pairs.push([key, item]);
  }
  return Object.fromEntries(pairs);
}

function readSubmission(value: unknown): Submission | null {
  if (!record(value) || !record(value.answers) || !stringArray(value.evidence)) return null;
  const { answers } = value;
  if (!answerKeys.every(key => typeof answers[key] === "string" && Object.hasOwn(answerOptions[key], answers[key]))) return null;
  const safe: Answers = {
    suspect: String(answers.suspect), location: String(answers.location), motive: String(answers.motive)
  };
  return { answers: safe, evidence: value.evidence };
}

function decode(value: unknown): Investigation | null {
  if (!record(value)) return null;
  const { started, room, visited, discovered, saved, important, board, connections } = value;
  if (typeof started !== "boolean" || !isRoom(room) || !stringArray(visited) || !visited.every(isRoom)
    || !stringArray(discovered) || !stringArray(saved) || !stringArray(important) || !stringArray(board)
    || !Array.isArray(connections) || !connections.every(isConnection)) return null;
  const notes = entries(value.notes, (entry, id): entry is string => discovered.includes(id) && typeof entry === "string" && entry.length <= noteLimit);
  const assigned = entries(value.categories, (entry, id): entry is Category => discovered.includes(id) && member(categories, entry));
  const conversations = entries(value.conversations, (entry, id): entry is Conversation => questionById.has(id)
    && (entry === "asked" || entry === "shown"));
  if (!notes || !assigned || !conversations) return null;
  const submission = value.submission === null ? null : readSubmission(value.submission);
  if (value.submission !== null && !submission) return null;
  const progress: Investigation = {
    started, room, visited, discovered, saved, important, board, notes, categories: assigned, conversations,
    connections: connections.map(({ a, b, type }) => ({ a, b, type })), submission
  };
  if (started ? !visited.includes(room) || !visited.includes(caseFile.startingRoom)
    : room !== caseFile.startingRoom || visited.length || discovered.length || Object.keys(conversations).length || submission) return null;
  if (!discovered.every(id => {
    const dossier = dossierById.get(id);
    return dossier && visited.includes(dossier.room) && canRead(progress, id);
  })) return null;
  if (Object.entries(conversations).some(([id, mode]) => {
    const question = questionById.get(id)!;
    return !visited.includes(caseFile.interviewRoom) || !canAsk(progress, question, mode)
      || (question.reveals && !discovered.includes(question.reveals));
  })) return null;
  if (!saved.every(id => discovered.includes(id)) || !important.every(id => discovered.includes(id))
    || !board.every(id => saved.includes(id))) return null;
  if (connections.some(({ a, b }) => a === b || !board.includes(a) || !board.includes(b))
    || new Set(connections.map(pairKey)).size !== connections.length) return null;
  if (submission && !canSubmit(progress, submission)) return null;
  return progress;
}

export function serializeArchive(progress: Investigation) {
  return JSON.stringify({
    caseId: caseFile.id, version, savedAt: new Date().toISOString(), progress,
    score: progress.submission ? reportFor(progress, progress.submission).score : null
  }, null, 2);
}

export function parseArchive(raw: string): LoadResult {
  if (raw.length > maxSaveSize) return { ok: false, reason: "format" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    if (error instanceof SyntaxError) return { ok: false, reason: "format" };
    throw error;
  }
  if (!record(parsed)) return { ok: false, reason: "format" };
  if (parsed.caseId !== caseFile.id) return { ok: false, reason: "case" };
  if (parsed.version !== version) return { ok: false, reason: "version" };
  const progress = decode(parsed.progress);
  return progress ? { ok: true, progress } : { ok: false, reason: "format" };
}
