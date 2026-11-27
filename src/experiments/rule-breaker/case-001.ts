import type { Level } from "./engine";

export const ruleBreakerSlug = "rule-breaker";

export const case001 = {
  id: "case-001",
  width: 8,
  height: 3,
  pieces: [
    { id: "mote", kind: "entity", noun: "MOTE", at: [6, 1] },
    { id: "star", kind: "entity", noun: "STAR", at: [3, 1] },
    { id: "wall-1", kind: "entity", noun: "WALL", at: [6, 0] },
    { id: "wall-2", kind: "entity", noun: "WALL", at: [2, 1] },
    { id: "wall-3", kind: "entity", noun: "WALL", at: [4, 1] },
    { id: "wall-4", kind: "entity", noun: "WALL", at: [2, 2] },
    { id: "wall-5", kind: "entity", noun: "WALL", at: [3, 2] },
    { id: "mote-word", kind: "word", token: "MOTE", at: [0, 0] },
    { id: "control-is", kind: "word", token: "IS", at: [0, 1] },
    { id: "control-word", kind: "word", token: "CONTROL", at: [0, 2] },
    { id: "wall-word", kind: "word", token: "WALL", at: [5, 0] },
    { id: "wall-is", kind: "word", token: "IS", at: [5, 1] },
    { id: "block-word", kind: "word", token: "BLOCK", at: [5, 2] },
    { id: "star-word", kind: "word", token: "STAR", at: [7, 0] },
    { id: "goal-is", kind: "word", token: "IS", at: [7, 1] },
    { id: "goal-word", kind: "word", token: "GOAL", at: [7, 2] }
  ]
} as const satisfies Level;
