import type { Locale } from "../../lib/locale";
import { testConfig } from "./config";
import { englishFacets } from "./questions.en";
import { englishDimensions, englishMacro, englishPairs, englishPairStates, englishScoreLevels } from "./report.en";
import {
  answerOptions, closingText, describeDimension, describeFacets, describePair, dimensions, disclaimer,
  facetObservation, macroDescriptions, scoreLevel, type DimensionId, type QuizResult, type questions
} from "./model";

export const englishQuizTitle = "Seven Deadly Sins × Seven Virtues";

export function makeQuizEdition(locale: Locale) {
  const en = locale === "en";
  const traits = en ? englishDimensions : dimensions;
  const scored = (score: number) => {
    const { level, label } = scoreLevel(score);
    return en ? englishScoreLevels[level] : label;
  };
  const facets = (id: DimensionId, scores: QuizResult["facetScores"][DimensionId]) =>
    describeFacets(id, scores).map(facet => en ? {
      ...facet, name: englishFacets[id][facet.id].name, cue: englishFacets[id][facet.id].cue
    } : facet);
  const observeFacets = (id: DimensionId, scores: QuizResult["facetScores"][DimensionId]) => {
    if (!en) return facetObservation(id, scores);
    const [a, b] = facets(id, scores);
    if (a.score === b.score) return `${a.name} and ${b.name.toLowerCase()} scored equally here. Notice the situations where each one appears.`;
    const [higher, lower] = a.score > b.score ? [a, b] : [b, a];
    return `${higher.name} scored higher than ${lower.name.toLowerCase()} here. Consider the two behaviors separately.`;
  };

  return {
    title: en ? englishQuizTitle : testConfig.title,
    disclaimer: en
      ? "This is an interactive work for entertainment and self-reflection, not a clinical diagnosis or standardized psychological assessment. Scores describe your answers, not population percentiles or worth. Do not use them for diagnosis, hiring, or other high-stakes decisions."
      : disclaimer,
    sides: en ? { sin: "Seven Deadly Sins", virtue: "Seven Virtues" } : { sin: "七宗罪", virtue: "七美德" },
    options: en ? [[1, "Not like me at all"], [2, "Mostly not like me"], [3, "It depends"], [4, "Mostly like me"], [5, "Very much like me"]] as const : answerOptions,
    question(question: (typeof questions)[number]) {
      if (!en) return question.text;
      return englishFacets[question.dimensionId][question.facetId].items[question.id.endsWith("1") ? 0 : 1];
    },
    traits, facets, observeFacets, scored,
    points: (score: number) => en ? `${score} / 100` : `${score} 分`,
    traitNotes(id: DimensionId, score: number) {
      if (!en) return describeDimension(id, score);
      const trait = englishDimensions[id];
      const lead = {
        low: ["This tendency didn't stand out in your answers. Where relevant, you could try this: ", "This score doesn't mean you have this blind spot. In a similar situation, watch for "],
        moderate: ["This tendency may depend on the situation. When it appears, you could try this: ", "If it keeps coming up in certain situations, watch for "],
        visible: ["This tendency was noticeable in your answers. It may help you do this: ", "Under pressure or in a changing situation, watch for "],
        strong: ["This tendency stood out in your answers. When you have a choice, it may help you do this: ", "When this becomes your default response, watch for "]
      }[scoreLevel(score).level];
      return { ...trait, positive: lead[0] + trait.positiveExpression, caution: lead[1] + trait.blindSpot[0].toLowerCase() + trait.blindSpot.slice(1) };
    },
    pair(pair: QuizResult["pairAnalysis"][number]) {
      if (!en) return { state: pair.state, reading: describePair(pair.sin, pair.state) };
      const [state, index] = englishPairStates[pair.state];
      return { state, reading: index === -1
        ? "At least one score is in the middle range. Both behaviors may vary by situation; read the scores and facets separately."
        : englishPairs[pair.sin][index] };
    },
    archetype({ archetype, scores }: QuizResult) {
      const { sin, virtue, type, rankedSins, rankedVirtues } = archetype;
      if (!en) return { title: archetype.title, type, description: archetype.description, detail: macroDescriptions[type] };
      const [label, detail] = englishMacro[type];
      const reading = (id: DimensionId, next: DimensionId) => {
        const tied = scores[id] === scores[next];
        return `${traits[id].name} ${tied ? "tied for the highest score" : "scored highest"} on its side${scores[id] < 65 ? " but stayed below 65" : " and reached 65 or higher"}`;
      };
      return {
        title: `${traits[sin].strength} × ${traits[virtue].strength}`,
        type: label, detail,
        description: `${reading(sin, rankedSins[1])}. ${reading(virtue, rankedVirtues[1])}. These are two points to reflect on, not a verdict about who you are.`
      };
    },
    closing(result: QuizResult) {
      if (!en) return closingText(result);
      const { scores, facetScores, archetype: { rankedSins: [sin, nextSin], rankedVirtues: [virtue, nextVirtue] } } = result;
      const label = (id: DimensionId) => `${traits[id].name} (${scores[id]})`;
      return `The highest sin-side scores were ${label(sin)} and ${label(nextSin)}; the highest virtue-side scores were ${label(virtue)} and ${label(nextVirtue)}. Rank alone doesn't mean a tendency stands out. ${observeFacets(sin, facetScores[sin])} ${observeFacets(virtue, facetScores[virtue])} Think of a recent moment and ask: ${traits[sin].reflectionPrompt} Then try another angle: ${traits[virtue].reflectionPrompt}`;
    }
  };
}
