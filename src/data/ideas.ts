import type { Locale } from "@/lib/locale";

export type PublicIdea = {
  id: string;
  title: string;
  description: string;
  category: string;
  state: string;
  tone: "paper" | "coral" | "blue" | "sage" | "ink" | "yellow";
};

export const ideas: PublicIdea[] = [
  {
    id: "idea-001",
    title: "A game that only uses silence",
    description: "Can a game communicate everything it needs without using a single sound?",
    category: "GAME DESIGN",
    state: "OPEN",
    tone: "paper"
  },
  {
    id: "idea-002",
    title: "A map of imaginary places",
    description: "Generate a map from a collection of made-up place names and half-remembered details.",
    category: "GENERATIVE",
    state: "SKETCH",
    tone: "coral"
  },
  {
    id: "idea-003",
    title: "The internet's smallest museum",
    description: "A tiny gallery dedicated to ordinary objects with unusually good stories.",
    category: "STORY",
    state: "OPEN",
    tone: "blue"
  },
  {
    id: "idea-004",
    title: "A mood translated into shapes",
    description: "Choose a feeling and let a little visual system turn it into a moving composition.",
    category: "VISUAL",
    state: "SKETCH",
    tone: "sage"
  },
  {
    id: "idea-005",
    title: "An unnecessarily specific calculator",
    description: "A collection of calculators for questions nobody thought to ask.",
    category: "TOOL",
    state: "OPEN",
    tone: "yellow"
  },
  {
    id: "idea-006",
    title: "A story with a missing middle",
    description: "Read the beginning and ending, then invent the part that connects them.",
    category: "WRITING",
    state: "SEED",
    tone: "ink"
  },
  {
    id: "idea-007",
    title: "Cursor Universe",
    description: "An interactive visual playground where movement, particles, and simple gestures become the material.",
    category: "VISUAL",
    state: "SKETCH",
    tone: "blue"
  },
  {
    id: "idea-008",
    title: "Story Machine",
    description: "An AI-powered story toy for combining characters, places, and what-if scenarios into new narratives.",
    category: "AI TOY",
    state: "SEED",
    tone: "ink"
  },
  {
    id: "idea-009",
    title: "Reaction Lab",
    description: "A tiny reaction-time game exploring attention, anticipation, and the space between seeing and doing.",
    category: "GAME",
    state: "SKETCH",
    tone: "sage"
  },
  {
    id: "idea-010",
    title: "Color Playground",
    description: "A visual tool for generating, mixing, and saving unexpected color combinations.",
    category: "TOOL",
    state: "SEED",
    tone: "paper"
  },
  {
    id: "idea-011",
    title: "What If?",
    description: "A branching thought experiment that turns unusual questions into paths worth exploring.",
    category: "AI TOY",
    state: "SEED",
    tone: "yellow"
  }
];

const chinese: Record<string, readonly [title: string, description: string]> = {
  "idea-001": ["一个只用沉默的游戏", "不发出一点声音，游戏还说得清它想说的事吗？"],
  "idea-002": ["一张虚构地点的地图", "用虚构的地名和记不太清的细节，拼出一张从没去过的地图。"],
  "idea-003": ["互联网上最小的博物馆", "一间很小的展厅，专为那些平凡却有好故事的物件而开。"],
  "idea-004": ["把心情翻译成形状", "选一种心情，让小小的视觉系统把它变成一幅会动的构图。"],
  "idea-005": ["一台特别挑题的计算器", "一组专门计算那些没人想到要问的问题的计算器。"],
  "idea-006": ["一个少了中间的故事", "读完开头和结尾，再把连接它们的那一段写出来。"],
  "idea-007": ["指针宇宙", "让移动、粒子和简单手势变成创作材料的互动游乐场。"],
  "idea-008": ["故事机器", "把人物、地点和「如果」搅在一起，让人工智能拼出新的故事。"],
  "idea-009": ["反应实验室", "一个小小的反应游戏，观察注意、预判，以及看见到行动之间的那一刻。"],
  "idea-010": ["色彩游乐场", "生成、混搭并保存意料之外的颜色组合。"],
  "idea-011": ["要是……呢？", "一个会分岔的思想实验，把古怪的问题变成可以走进去的小路。"]
};

const categories: Record<string, string> = {
  "GAME DESIGN": "游戏设计", GENERATIVE: "生成实验", STORY: "故事", VISUAL: "视觉",
  TOOL: "工具", WRITING: "写作", "AI TOY": "AI 玩具", GAME: "游戏"
};
const states: Record<string, string> = { OPEN: "开放", SKETCH: "草图", SEED: "种子" };

export function getIdeas(locale: Locale): PublicIdea[] {
  if (locale === "en") return ideas;
  return ideas.map(idea => {
    const copy = chinese[idea.id];
    if (!copy) throw new Error(`Missing Chinese copy for ${idea.id}`);
    const [title, description] = copy;
    return { ...idea, title, description, category: categories[idea.category], state: states[idea.state] };
  });
}
