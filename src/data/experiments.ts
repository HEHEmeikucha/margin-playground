import { testConfig } from "@/experiments/seven-sins/config";
import type { Locale } from "@/lib/locale";
import { englishQuizTitle } from "@/experiments/seven-sins/presentation";

export type ExperimentStatus = "published" | "in-progress";
export type ExperimentCategory = "game" | "visual" | "ai" | "tool";

export type Experiment = {
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  category: ExperimentCategory;
  categoryLabel: string;
  status: ExperimentStatus;
  cover: "coral" | "blue" | "ink" | "sage" | "lavender" | "yellow";
  coverWord: string;
  featured: boolean;
  language?: string;
};

export const experiments: Experiment[] = [
  {
    slug: "museum-of-almost",
    number: "001",
    title: "The Museum of Almost",
    subtitle: "A small museum of unfinished moments.",
    description: "A museum of things that almost happened.",
    category: "visual",
    categoryLabel: "INTERACTIVE EXPLORATION",
    status: "in-progress",
    cover: "ink",
    coverWord: "THE MUSEUM\nOF ALMOST",
    featured: false
  },
  {
    slug: "word-playground",
    number: "002",
    title: "Word Playground",
    subtitle: "Three words. One tiny story.",
    description:
      "Use three random words in one tiny story. You have 60 seconds.",
    category: "game",
    categoryLabel: "GAME",
    status: "in-progress",
    cover: "coral",
    coverWord: "WORD\nPLAY",
    featured: true
  },
  {
    slug: testConfig.slug,
    number: "003",
    title: testConfig.title,
    subtitle: "十四维人格光谱 · 56 道题 · 10–12 分钟",
    description: "分别观察七种欲望倾向与七种美德资源，读一份基于你实际作答的十四维报告。",
    category: "tool",
    categoryLabel: "PERSONALITY TEST",
    status: "published",
    cover: "lavender",
    coverWord: "七宗罪\n七美德",
    featured: true,
    language: "zh-CN"
  }
];

const experimentSlugs = new Set<string>();

const chinese = {
  "museum-of-almost": {
    title: "差一点博物馆", subtitle: "收藏那些差一点发生的瞬间。",
    description: "收藏那些没有真正发生，却一直留在记忆里的瞬间。",
    categoryLabel: "互动探索", coverWord: "那些差一点\n发生的事。"
  },
  "word-playground": {
    title: "词语游乐场", subtitle: "三个词，一个小故事。",
    description: "抽取三个词，60 秒写成一个小故事。当前游戏使用英文词汇。",
    categoryLabel: "限时写作", coverWord: "词语\n游乐场。"
  }
} satisfies Record<string, Partial<Experiment>>;

export function localizeExperiment(experiment: Experiment, locale: Locale): Experiment {
  if (experiment.slug === testConfig.slug) {
    if (locale === "zh-CN") return { ...experiment, categoryLabel: "自我探索" };
    return {
      ...experiment, language: locale, title: englishQuizTitle,
      subtitle: "14 traits · 56 questions · 10–12 minutes",
      description: "Explore seven desires and seven ways of regulating them in a 14-trait profile based on your answers.",
      coverWord: "SEVEN DEADLY SINS\nSEVEN VIRTUES"
    };
  }
  const translated = chinese[experiment.slug as keyof typeof chinese];
  return locale === "zh-CN" && translated ? { ...experiment, ...translated, language: locale } : experiment;
}

for (const { slug } of experiments) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`Invalid experiment slug: ${slug}`);
  }
  if (experimentSlugs.has(slug)) {
    throw new Error(`Duplicate experiment slug: ${slug}`);
  }
  experimentSlugs.add(slug);
}

export function getExperimentStatusLabel(status: ExperimentStatus, locale: Locale = "en"): string {
  return locale === "en" ? (status === "published" ? "PLAY NOW" : "IN THE LAB")
    : (status === "published" ? "已发布" : "原型");
}
