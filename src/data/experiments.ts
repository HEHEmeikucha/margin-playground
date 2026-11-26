export type ExperimentStatus = "published" | "in-progress" | "idea";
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
  statusLabel: string;
  cover: "coral" | "blue" | "ink" | "sage" | "lavender" | "yellow";
  coverWord: string;
  featured: boolean;
};

export const experiments: Experiment[] = [
  {
    slug: "word-playground",
    number: "01",
    title: "Word Playground",
    subtitle: "Three words. One tiny story.",
    description:
      "A playful writing challenge built around random words, short timers, and unexpected combinations.",
    category: "game",
    categoryLabel: "GAME",
    status: "in-progress",
    statusLabel: "IN THE LAB",
    cover: "coral",
    coverWord: "WORD\nPLAY",
    featured: true
  },
  {
    slug: "cursor-universe",
    number: "02",
    title: "Cursor Universe",
    subtitle: "A little universe follows your hand.",
    description:
      "An interactive visual playground where movement, particles, and simple gestures become the material.",
    category: "visual",
    categoryLabel: "VISUAL",
    status: "in-progress",
    statusLabel: "IN THE LAB",
    cover: "blue",
    coverWord: "MOVE\nAROUND",
    featured: true
  },
  {
    slug: "story-machine",
    number: "03",
    title: "Story Machine",
    subtitle: "Give it a thought. Get a strange little story.",
    description:
      "An AI-powered story toy for combining characters, places, and what-if scenarios into new narratives.",
    category: "ai",
    categoryLabel: "AI TOY",
    status: "idea",
    statusLabel: "AN IDEA",
    cover: "ink",
    coverWord: "STORY\nMODE",
    featured: true
  },
  {
    slug: "reaction-lab",
    number: "04",
    title: "Reaction Lab",
    subtitle: "How quick are you, really?",
    description:
      "A tiny reaction-time game exploring attention, anticipation, and the space between seeing and doing.",
    category: "game",
    categoryLabel: "GAME",
    status: "in-progress",
    statusLabel: "IN THE LAB",
    cover: "sage",
    coverWord: "READY\nSET",
    featured: false
  },
  {
    slug: "color-playground",
    number: "05",
    title: "Color Playground",
    subtitle: "A happy accident in every palette.",
    description:
      "A visual tool for generating, mixing, and saving unexpected color combinations.",
    category: "tool",
    categoryLabel: "TOOL",
    status: "idea",
    statusLabel: "AN IDEA",
    cover: "lavender",
    coverWord: "COLOR\nSTUDY",
    featured: false
  },
  {
    slug: "what-if",
    number: "06",
    title: "What If?",
    subtitle: "Small questions. Strange alternate worlds.",
    description:
      "A branching thought experiment that turns unusual questions into paths worth exploring.",
    category: "ai",
    categoryLabel: "AI TOY",
    status: "idea",
    statusLabel: "AN IDEA",
    cover: "yellow",
    coverWord: "WHAT\nIF?",
    featured: false
  }
];
