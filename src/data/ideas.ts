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
  }
];
