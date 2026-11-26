export type ExhibitId = "clock" | "letter" | "bottle" | "stone";

type Exhibit = {
  id: ExhibitId;
  number: string;
  name: string;
  title: string;
  description: string;
  position: [number, number, number];
  color: string;
};

export const exhibits: Exhibit[] = [
  {
    id: "clock", number: "01", name: "Clock", title: "The Clock That Never Reached Noon",
    description: "An old brass clock with no hands and one peculiar mark.",
    position: [-2.9, 0, -2.25], color: "#e8b971"
  },
  {
    id: "letter", number: "02", name: "Letter", title: "The Letter That Was Never Sent",
    description: "An unaddressed envelope, held open by the air.",
    position: [2.9, 0, -2.25], color: "#ecccb7"
  },
  {
    id: "bottle", number: "03", name: "Bottle", title: "The Bottle That Kept Yesterday's Sunset",
    description: "A glass vessel with a little warmth left inside.",
    position: [-1.95, 0, 1.95], color: "#ffa897"
  },
  {
    id: "stone", number: "04", name: "Stone", title: "The Stone Without a Shadow",
    description: "A piece of dark stone that the light never quite explains.",
    position: [1.95, 0, 1.95], color: "#b2c5b8"
  }
];

export const chineseLabels = {
  clock: { name: "钟", title: "从未走到正午的钟", description: "一只没有指针的旧铜钟，只留下一处奇怪的记号。" },
  letter: { name: "信", title: "那封没有寄出的信", description: "一只没写地址的信封，仿佛被空气轻轻撑开。" },
  bottle: { name: "瓶子", title: "留住昨天日落的瓶子", description: "一只玻璃瓶，里面还留着一点暖意。" },
  stone: { name: "石头", title: "没有影子的石头", description: "一块深色的石头，光线也没能把它解释清楚。" }
} satisfies Record<ExhibitId, Pick<Exhibit, "name" | "title" | "description">>;

export type GalleryLook = {
  yaw: number;
  pitch: number;
  horizontal: number;
  vertical: number;
  dragged: boolean;
};