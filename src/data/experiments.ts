import { memoryMatchSlug } from "@/experiments/memory-match/game";
import { archiveSlug } from "@/experiments/the-archive/case-001";
import { logicGridSlug } from "@/experiments/logic-grid/case-001";
import { ruleBreakerSlug } from "@/experiments/rule-breaker/case-001";
import { shadowTheatreSlug } from "@/experiments/shadow-theatre/state";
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
    featured: false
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
  },
  {
    slug: memoryMatchSlug,
    number: "004",
    title: "Memory Match",
    subtitle: "Two cards at a time. Find every pair.",
    description: "Match identical symbols in a quick memory game with three difficulties.",
    category: "game",
    categoryLabel: "MEMORY GAME",
    status: "in-progress",
    cover: "blue",
    coverWord: "MEMORY\nMATCH",
    featured: false
  },
  {
    slug: archiveSlug,
    number: "005",
    title: "The Archive",
    subtitle: "The Last Recording",
    description: "A tape vanishes on the eve of a radio station’s farewell. Search the records, question witnesses and reconstruct what happened.",
    category: "game",
    categoryLabel: "INVESTIGATION",
    status: "in-progress",
    cover: "lavender",
    coverWord: "THE\nARCHIVE",
    featured: false
  },
  {
    slug: "2048",
    number: "006",
    title: "2048",
    subtitle: "Number Sediment",
    description: "Slide and merge matching tiles on a 4 × 4 board. Reach 2048, then see how far you can go.",
    category: "game",
    categoryLabel: "NUMBER PUZZLE",
    status: "published",
    cover: "sage",
    coverWord: "2048",
    featured: false
  },
  {
    slug: logicGridSlug,
    number: "007",
    title: "Logic Grid",
    subtitle: "A small game of logic & deduction.",
    description: "Read the clues, mark the grid, and work out who went where and what they took.",
    category: "game",
    categoryLabel: "LOGIC PUZZLE",
    status: "in-progress",
    cover: "lavender",
    coverWord: "LOGIC\nGRID",
    featured: false
  },
  {
    slug: shadowTheatreSlug,
    number: "008",
    title: "Shadow Theatre",
    subtitle: "Two screens, one light.",
    description: "Move and turn two objects to compose different shadows on two screens at the same time.",
    category: "game",
    categoryLabel: "SPATIAL PUZZLE",
    status: "in-progress",
    cover: "lavender",
    coverWord: "SHADOW\nTHEATRE",
    featured: false
  },
  {
    slug: ruleBreakerSlug,
    number: "009",
    title: "Rule Breaker",
    subtitle: "Move a word. Change the world.",
    description: "Push word tiles to rewrite the rules of a paper board. Play the first puzzle, The Wall That Wasn’t.",
    category: "game",
    categoryLabel: "RULE PUZZLE",
    status: "in-progress",
    cover: "ink",
    coverWord: "RULE\nBREAKER",
    featured: false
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
  },
  [memoryMatchSlug]: {
    title: "记忆翻牌", subtitle: "一次翻两张，找出所有相同图案。",
    description: "选一个难度，翻开两张牌，试着记住图案的位置。",
    categoryLabel: "记忆游戏", coverWord: "记忆\n翻牌。"
  },
  [archiveSlug]: {
    title: "不存在的档案馆", subtitle: "最后一卷录音带",
    description: "广播站告别展前夜，一卷母带从货架上消失了。查阅档案、访谈证人，还原那晚发生的事。",
    categoryLabel: "调查游戏", coverWord: "不存在的\n档案馆。"
  },
  "2048": {
    title: "2048", subtitle: "数字沉积",
    description: "在 4 × 4 棋盘上滑动并合并相同数字，合出 2048 后还能继续挑战。",
    categoryLabel: "数字益智"
  },
  [logicGridSlug]: {
    title: "逻辑推理格",
    subtitle: "一局短小的逻辑推理游戏。",
    description: "阅读线索，在三张关系表里标记和排除，还原每个人去过哪里、带走了什么。",
    categoryLabel: "逻辑推理",
    coverWord: "逻辑\n推理格。"
  },
  [shadowTheatreSlug]: {
    title: "影子剧场",
    subtitle: "两面幕，一盏灯。",
    description: "移动和旋转两件物体，让同一盏灯在两面幕上投出不同的图案。",
    categoryLabel: "空间解谜",
    coverWord: "影子\n剧场。"
  },
  [ruleBreakerSlug]: {
    title: "规则之外", subtitle: "推动一个词，改变棋盘上的规则。",
    description: "推移纸棋盘上的词块，改变物体的行为。首关试玩：那堵不算墙的墙。",
    categoryLabel: "规则解谜", coverWord: "规则\n之外。"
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
