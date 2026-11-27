import { answerOptions, bonusRelation, caseFile, dossiers, interviews, keyRelations, relationTypes, rooms,
  type Category, type Person, type Question, type RelationType, type Room } from "./case-001";

export const dossierById = new Map(dossiers.map(dossier => [dossier.id, dossier]));
export const questionById = new Map(Object.values(interviews).flat().map(question => [question.id, question]));
export const answerKeys = ["suspect", "location", "motive"] as const;
export type AnswerKey = typeof answerKeys[number];
export type Answers = Record<AnswerKey, string>;
export type Submission = { answers: Answers; evidence: string[] };
export type Connection = { a: string; b: string; type: RelationType };
export type Conversation = "asked" | "shown";

export type Investigation = {
  started: boolean;
  room: Room;
  visited: Room[];
  discovered: string[];
  saved: string[];
  important: string[];
  board: string[];
  notes: Record<string, string>;
  categories: Record<string, Category>;
  conversations: Record<string, Conversation>;
  connections: Connection[];
  submission: Submission | null;
};
export const noteLimit = 1200;
export function newInvestigation(): Investigation {
  return {
    started: false, room: caseFile.startingRoom, visited: [], discovered: [], saved: [], important: [],
    board: [], notes: {}, categories: {}, conversations: {}, connections: [], submission: null
  };
}

export function hasRequirements(state: Investigation, requires: string[] = []) {
  return requires.every(id => state.discovered.includes(id));
}

export function hintFor(state: Investigation) {
  return caseFile.hints.find(({ records, exhibitQuestion }) => !hasRequirements(state, records)
    || (!!exhibitQuestion && state.conversations[exhibitQuestion] !== "shown"))?.text ?? caseFile.closingHint;
}

export function canRead(state: Investigation, id: string) {
  const dossier = dossierById.get(id);
  return !!dossier && hasRequirements(state, dossier.requires)
    && (!dossier.interview || interviews[dossier.interview].some(question =>
      question.reveals === id && state.conversations[question.id]));
}

export function canAsk(state: Investigation, question: Question, mode: Conversation) {
  return hasRequirements(state, question.requires)
    && (mode !== "shown" || (!!question.exhibit && state.discovered.includes(question.exhibit)));
}

export function interviewComplete(state: Investigation, person: Person) {
  return interviews[person].every(question => state.conversations[question.id] === (question.exhibit ? "shown" : "asked"));
}

export function pairKey({ a, b }: Pick<Connection, "a" | "b">) {
  return [a, b].sort().join(":");
}

export function matchingRelation(connection: Connection) {
  return [...keyRelations, bonusRelation].find(relation =>
    pairKey(relation) === pairKey(connection) && relation.type === connection.type);
}

export function canSubmit(state: Investigation, submission: Submission) {
  return answerKeys.every(key => Object.hasOwn(answerOptions[key], submission.answers[key]))
    && new Set(submission.evidence).size === submission.evidence.length
    && submission.evidence.length >= 2
    && submission.evidence.every(id => state.saved.includes(id));
}

export function reportFor(state: Investigation, submission: Submission) {
  const matches = answerKeys.filter(key => submission.answers[key] === caseFile.truth[key]);
  const missingCore = caseFile.core.filter(id => !state.discovered.includes(id));
  const unmatched = keyRelations.filter(relation => !state.connections.some(connection =>
    pairKey(relation) === pairKey(connection) && relation.type === connection.type));
  const points = { answers: matches.length * 25, relations: (keyRelations.length - unmatched.length) * 5,
    core: missingCore.length === 0 ? 5 : 0 };
  const score = points.answers + points.relations + points.core;
  return { score, points, matches, missingCore, unmatched, level: score >= 90 ? 0 : score >= 70 ? 1 : score >= 45 ? 2 : 3 };
}

type Action =
  | { kind: "start" }
  | { kind: "visit"; room: Room }
  | { kind: "read" | "save" | "important" | "board"; id: string }
  | { kind: "note"; id: string; value: string }
  | { kind: "category"; id: string; value: Category }
  | { kind: "ask"; id: string; mode: Conversation }
  | { kind: "connect"; connection: Connection }
  | { kind: "disconnect"; pair: string }
  | { kind: "submit"; submission: Submission };

const add = <T,>(items: T[], item: T) => items.includes(item) ? items : [...items, item];
const toggle = (items: string[], item: string) => items.includes(item) ? items.filter(value => value !== item) : [...items, item];

export function investigate(state: Investigation, action: Action): Investigation | null {
  if (state.submission) return null;
  if (action.kind === "start") {
    return state.started ? null : { ...state, started: true, visited: [state.room] };
  }
  if (!state.started) return null;
  switch (action.kind) {
    case "visit":
      return Object.hasOwn(rooms, action.room) ? { ...state, room: action.room, visited: add(state.visited, action.room) } : null;
    case "read":
      return canRead(state, action.id) && state.visited.includes(dossierById.get(action.id)!.room)
        ? { ...state, discovered: add(state.discovered, action.id) } : null;
    case "ask": {
      const question = questionById.get(action.id);
      if (!state.visited.includes(caseFile.interviewRoom) || !question || !canAsk(state, question, action.mode)) return null;
      return {
        ...state,
        conversations: { ...state.conversations, [action.id]: state.conversations[action.id] === "shown" ? "shown" : action.mode },
        discovered: question.reveals ? add(state.discovered, question.reveals) : state.discovered
      };
    }
    case "save": {
      if (!state.discovered.includes(action.id)) return null;
      const removing = state.saved.includes(action.id);
      return { ...state, saved: toggle(state.saved, action.id),
        board: removing ? state.board.filter(id => id !== action.id) : state.board,
        connections: removing ? state.connections.filter(({ a, b }) => a !== action.id && b !== action.id) : state.connections };
    }
    case "important":
      return state.discovered.includes(action.id) ? { ...state, important: toggle(state.important, action.id) } : null;
    case "note":
      if (!state.discovered.includes(action.id) || action.value.length > noteLimit) return null;
      return { ...state, notes: { ...state.notes, [action.id]: action.value } };
    case "category":
      return state.discovered.includes(action.id) ? { ...state, categories: { ...state.categories, [action.id]: action.value } } : null;
    case "board": {
      if (!state.saved.includes(action.id)) return null;
      const removing = state.board.includes(action.id);
      return { ...state, board: toggle(state.board, action.id),
        connections: removing ? state.connections.filter(({ a, b }) => a !== action.id && b !== action.id) : state.connections };
    }
    case "connect": {
      const { a, b, type } = action.connection;
      if (a === b || !state.board.includes(a) || !state.board.includes(b) || !Object.hasOwn(relationTypes, type)) return null;
      return { ...state, connections: [...state.connections.filter(link => pairKey(link) !== pairKey(action.connection)), action.connection] };
    }
    case "disconnect":
      return { ...state, connections: state.connections.filter(link => pairKey(link) !== action.pair) };
    case "submit":
      return canSubmit(state, action.submission) ? { ...state, submission: action.submission } : null;
  }
}

export type InvestigationAction = Action;
