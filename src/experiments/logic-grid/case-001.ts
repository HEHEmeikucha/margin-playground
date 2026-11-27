import type { Constraint } from "./answer";

export const logicGridSlug = "logic-grid";
export type Copy = readonly [zh: string, en: string];
export type Category = { id: string; label: Copy; entities: readonly { id: string; label: Copy }[] };
type Clue = Constraint & { id: string; text: Copy };
const category = (id: string, label: Copy, entities: readonly [string, string, string][]): Category => ({
  id, label, entities: entities.map(([id, zh, en]) => ({ id, label: [zh, en] }))
});

export const case001 = {
  id: "case-001", number: "001", revision: 1, minutes: 3, base: "people",
  difficulty: ["入门", "Beginner"] satisfies Copy,
  title: ["博物馆的最后一夜", "The Museum’s Last Night"] satisfies Copy,
  story: [
    "昨晚闭馆前，三位工作人员分别去了不同的地方，各带走一件不同的物品。值班记录有缺漏，请用留下的线索还原他们的行动。",
    "Before closing last night, three museum staff members each visited a different place and took a different object. Use what’s left of the log to reconstruct their rounds."
  ] satisfies Copy,
  categories: [
    category("people", ["人物", "People"], [["lin", "林", "Lin"], ["zhou", "周", "Zhou"], ["chen", "陈", "Chen"]]),
    category("places", ["地点", "Places"], [["library", "图书室", "Library"], ["kitchen", "厨房", "Kitchen"], ["balcony", "阳台", "Balcony"]]),
    category("objects", ["物品", "Objects"], [["key", "钥匙", "Key"], ["watch", "怀表", "Pocket watch"], ["envelope", "信封", "Envelope"]])
  ],
  clues: [
    { id: "01", a: "lin", b: "library", mark: "no", text: ["林没有去图书室。", "Lin did not visit the library."] },
    { id: "02", a: "balcony", b: "key", mark: "yes", text: ["拿钥匙的人去了阳台。", "The person who took the key visited the balcony."] },
    { id: "03", a: "chen", b: "balcony", mark: "no", text: ["陈没有去阳台。", "Chen did not visit the balcony."] },
    { id: "04", a: "library", b: "envelope", mark: "yes", text: ["拿信封的人去了图书室。", "The person who took the envelope visited the library."] },
    { id: "05", a: "lin", b: "key", mark: "no", text: ["林没有拿钥匙。", "Lin did not take the key."] }
  ] satisfies Clue[]
};

export const practice = {
  base: "people",
  categories: [
    category("people", ["人物", "People"], [["yu", "小雨", "Xiaoyu"], ["he", "小禾", "Xiaohe"], ["chuan", "小川", "Xiaochuan"]]),
    category("places", ["地点", "Places"], [["hall", "大厅", "Hall"], ["garden", "花园", "Garden"], ["terrace", "露台", "Terrace"]]),
    category("objects", ["物品", "Objects"], [["map", "地图", "Map"], ["badge", "徽章", "Badge"], ["sketchbook", "画册", "Sketchbook"]])
  ]
};
