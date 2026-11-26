import type { ComponentType } from "react";
import { MuseumOfAlmost } from "@/components/experiments/museum/museum-of-almost";
import { WordPlayground } from "@/components/experiments/word-playground";
import { SevenSinsQuiz } from "@/components/experiments/seven-sins/quiz";
import { testConfig } from "./seven-sins/config";

const experimentRegistry = new Map<string, ComponentType>([
  ["word-playground", WordPlayground],
  ["museum-of-almost", MuseumOfAlmost],
  [testConfig.slug, SevenSinsQuiz]
]);

export function getExperimentComponent(slug: string): ComponentType | undefined {
  return experimentRegistry.get(slug);
}