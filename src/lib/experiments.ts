import { experiments, localizeExperiment, type Experiment } from "@/data/experiments";
import type { Locale } from "./locale";
import { getExperimentComponent } from "@/experiments/registry";

export function getPublishedExperiments(locale: Locale = "zh-CN"): Experiment[] {
  return experiments.filter(
    (experiment) => experiment.status === "published" && getExperimentComponent(experiment.slug)
  ).map(experiment => localizeExperiment(experiment, locale));
}

export function getLabExperiments(locale: Locale = "zh-CN"): Experiment[] {
  return experiments.filter((experiment) => experiment.status === "in-progress")
    .map(experiment => localizeExperiment(experiment, locale));
}

export function getExperimentHref(experiment: Experiment): string {
  const section = experiment.status === "published" ? "play" : "lab";
  return `/${section}/${experiment.slug}`;
}

export function getExperimentIndexId(experiment: Experiment): string {
  return `archive-${experiment.slug}`;
}