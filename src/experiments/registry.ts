import type { ComponentType } from "react";
import { Game2048 } from "@/components/experiments/2048/game";
import { MuseumOfAlmost } from "@/components/experiments/museum/museum-of-almost";
import { MemoryMatch } from "@/components/experiments/memory-match/memory-match";
import { WordPlayground } from "@/components/experiments/word-playground";
import { SevenSinsQuiz } from "@/components/experiments/seven-sins/quiz";
import { TheArchive } from "@/components/experiments/the-archive/the-archive";
import { LogicGrid } from "@/components/experiments/logic-grid/logic-grid";
import { ShadowTheatre } from "@/components/experiments/shadow-theatre/shadow-theatre";
import { RuleBreaker } from "@/components/experiments/rule-breaker/rule-breaker";
import { memoryMatchSlug } from "./memory-match/game";
import { archiveSlug } from "./the-archive/case-001";
import { logicGridSlug } from "./logic-grid/case-001";
import { shadowTheatreSlug } from "./shadow-theatre/state";
import { ruleBreakerSlug } from "./rule-breaker/case-001";
import { testConfig } from "./seven-sins/config";

const experimentRegistry = new Map<string, ComponentType>([
  ["word-playground", WordPlayground],
  ["museum-of-almost", MuseumOfAlmost],
  [memoryMatchSlug, MemoryMatch],
  [testConfig.slug, SevenSinsQuiz],
  [archiveSlug, TheArchive],
  ["2048", Game2048],
  [logicGridSlug, LogicGrid],
  [shadowTheatreSlug, ShadowTheatre],
  [ruleBreakerSlug, RuleBreaker]
]);

export function getExperimentComponent(slug: string): ComponentType | undefined {
  return experimentRegistry.get(slug);
}