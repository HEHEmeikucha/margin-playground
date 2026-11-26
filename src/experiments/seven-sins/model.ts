import { testConfig } from "./config";
import { dimensionFacets, facetIds, type FacetId } from "./question-bank";

export const pairs = [
  ["P", "H"], ["E", "K"], ["W", "PA"], ["SL", "D"], ["GR", "GE"], ["GL", "TE"], ["LU", "CH"]
] as const;

type Pair = (typeof pairs)[number];
export type DimensionId = Pair[number];
export type Scores = Record<DimensionId, number>;
export type FacetScores = Record<DimensionId, Record<FacetId, number>>;
export type Answer = 1 | 2 | 3 | 4 | 5;
export type Answers = Partial<Record<string, Answer>>;

function dimension(name: string, description: string, strength: string, positiveExpression: string, blindSpot: string, daily: string, reflectionPrompt: string) {
  return { name, description, strength, positiveExpression, blindSpot, daily, reflectionPrompt };
}

const definitions = {
  P: dimension("傲慢", "觉得自己的意见应占多大分量，以及成果受到认可有多重要。", "自我主张", "有信心说出自己的判断，让自己的贡献被看见。", "把意见受到重视等同于意见一定正确。", "共同决定时想要多少发言权，以及成果没被提及时的反应。", "如果没人知道是我做的，我会怎样评价这件事？"),
  H: dimension("谦逊", "承认认知边界、听取反馈和修正观点的意愿。", "开放修正", "坦然承认不了解的事，并从具体反馈中学习。", "只顾吸收他人意见，低估自己的经验和贡献。", "被纠正时，是否能听完再解释或修正。", "哪条意见值得采纳？哪部分我的判断仍然成立？"),
  E: dimension("嫉妒", "对相似处境中的比较，以及对他人优势的敏感度。", "比较意识", "借由比较发现自己真正想追求的目标。", "把别人的进度当作衡量自己价值的唯一刻度。", "看到同伴取得进展时，注意力放在哪里。", "我真正想要的是对方的结果，还是它所代表的东西？"),
  K: dimension("仁善", "留意他人的处境，并以理解和善意回应。", "理解他人", "留出空间听见不同经历，让被忽视的人更容易参与。", "为了照顾别人而忽略自己的承受范围。", "发现有人被冷落或出错时，如何理解和处理。", "我能给出什么帮助，同时不越过自己的界限？"),
  W: dimension("暴怒", "遭遇阻碍、误解或不公时，情绪被激起并表达的速度。", "情绪反应", "留意不公和界限被越过的时刻，并指出问题。", "在意图还没说清楚前，先用过于尖锐的语气回应。", "小问题反复发生或者争论被误读时的第一反应。", "如果等一会儿再回答，我最想传达的是什么？"),
  PA: dimension("耐心", "遇到挫折时愿意完成眼前的尝试，以及没有即时回报时能否接受等待。", "从容等待", "在卡住的时刻给自己一次完整的尝试，在等待中转向能做的事。", "把能等待误当成必须继续忍耐。", "计划受阻或结果尚未公布时，下一步怎么安排。", "这件事值得继续等待，还是该重新约定一个时间点？"),
  SL: dimension("怠惰", "在动力不足或缺少截止时间时，回避和延迟行动的倾向。", "行动取舍", "识别无意义的忙碌，区分休息与盲目投入。", "把必要的第一步一再推迟。", "面对耗时或不吸引人的任务，怎样开始或停下。", "今天能做的、最小且不需要等有动力的一步是什么？"),
  D: dimension("勤勉", "将计划化成步骤，并在新鲜感消退后持续投入。", "持续投入", "将复杂目标拆解成能执行和回顾的行动。", "把坚持和过度投入混在一起，忘记安排休息。", "任务重复或无人检查时，是否继续按计划执行。", "继续做有价值，还是调整计划更有价值？"),
  GR: dimension("贪婪", "在有限资源和机会面前保留优势、继续争取的倾向。", "资源意识", "留意稀缺、风险和未来的资源需求。", "已有足够保障时仍难以停止追加。", "分配机会或获得回报后，对「够了」的判断。", "如果再拿一点会影响别人，我的底线在哪里？"),
  GE: dimension("慷慨", "分享资源、时间、经验和认可的意愿。", "愿意分享", "主动承认他人的贡献，创造互相支持的机会。", "在没有余力时仍承担过多。", "资源有限或合作结束时，如何决定分配和给予。", "怎样分享既能帮到对方，也能长期维持？"),
  GL: dimension("暴食", "即时满足变得吸引人时，延长体验或难以停止的倾向。", "享受当下", "知道哪些体验能带来愉悦、休息和新鲜感。", "用短暂满足覆盖其他需求，或超过原来的安排。", "刷内容、购物或游戏超出计划时，是什么让自己继续。", "我需要的是更多刺激，还是另一种休息？"),
  TE: dimension("节制", "为容易过量的活动设定边界，并根据长期安排调整。", "自我节奏", "主动选择时长、预算和停止点，留出选择余地。", "把适度变成僵硬的自我限制。", "面对即时奖励时，是否会回看自己的时间或预算。", "哪条界限帮到了我，哪条已经没有必要？"),
  LU: dimension("色欲", "对新鲜吸引、被关注感和新体验的注意倾向；不涉及性取向或性行为。", "新鲜吸引", "保有对人和体验的好奇，不急于给每份吸引命名。", "追随新鲜感而忽略原有安排和承诺。", "意外的关注或吸引出现时，注意力如何转移。", "我想要的是体验这种感觉，还是实际改变什么？"),
  CH: dimension("贞洁", "依据真实意愿处理亲密边界，与道德纯洁无关。", "自主边界", "清楚表达愿意和不愿意，并尊重双方的选择。", "把稳固边界变成拒绝沟通和协商的固定规则。", "面对邀请或关注时，如何区分愿望、压力与承诺。", "如果不怕错过关注，我会作出同样的选择吗？")
};

export const sinIds = pairs.map(([sin]) => sin);
export const virtueIds = pairs.map(([, virtue]) => virtue);
export const dimensionIds = pairs.flat();
export const dimensions = definitions;
export function getDimension(id: DimensionId) {
  return {
    ...dimensions[id],
    id,
    category: sinIds.some(sin => sin === id) ? "sin" as const : "virtue" as const
  };
}

function dimensionQuestions(dimensionId: DimensionId) {
  return facetIds.flatMap(facetId => dimensionFacets[dimensionId][facetId].items.map((item, index) => ({
    id: `${dimensionId}-${facetId}${index + 1}`, dimensionId, facetId, ...item
  })));
}
const questionsByDimension = new Map(dimensionIds.map(id => [id, dimensionQuestions(id)]));
export const questions = Array.from(questionsByDimension.values()).flat();
export const questionsById = new Map(questions.map(question => [question.id, question]));
export const answerOptions = [
  [1, "非常不符合"], [2, "比较不符合"], [3, "视情况而定"], [4, "比较符合"], [5, "非常符合"]
] as const;
export const disclaimer = "这是一项用于娱乐和自我反思的互动作品，不是临床诊断或标准化心理测量。分数只描述本次作答，不是人群百分位或人格优劣，不应用于诊断、招聘或其他高风险决策。";

export function isAnswer(value: unknown): value is Answer {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
}

function shuffle<T>(items: readonly T[], random: () => number) {
  const order = [...items];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function makeQuestionOrder(random = Math.random) {
  const pool = pairs.map(pair => pair.map(id => shuffle(dimensionQuestions(id), random)));
  const order: { pairIndex: number; question: (typeof questions)[number] }[] = [];
  // Each pass contains one item per pair, so a different pair is always available.
  for (let pass = 0; pass < 8; pass++) {
    const remaining = shuffle(pool.map((pair, pairIndex) => ({
      pairIndex, question: pair[pass % 2][Math.floor(pass / 2)]
    })), random);
    while (remaining.length) {
      const previous = order.at(-1);
      const isDifferentPair = (entry: (typeof remaining)[number]) => entry.pairIndex !== previous?.pairIndex;
      const varied = remaining.findIndex(entry => isDifferentPair(entry) && entry.question.context !== previous?.question.context);
      order.push(remaining.splice(varied >= 0 ? varied : remaining.findIndex(isDifferentPair), 1)[0]);
    }
  }
  return order.map(({ question }) => question.id);
}

export function scoreQuiz(answers: Answers): { scores: Scores; facetScores: FacetScores } {
  const totals = {} as Record<DimensionId, Record<FacetId, number>>;
  for (const id of dimensionIds) totals[id] = { A: 0, B: 0 };
  for (const question of questions) {
    const answer = answers[question.id];
    if (!isAnswer(answer)) throw new RangeError(`Missing or invalid answer: ${question.id}`);
    totals[question.dimensionId][question.facetId] += question.reverseScored ? 6 - answer : answer;
  }
  const normalize = (sum: number) => Math.round((sum / 2 - 1) / 4 * 100);
  const facetScores = Object.fromEntries(dimensionIds.map(id => [
    id, { A: normalize(totals[id].A), B: normalize(totals[id].B) }
  ])) as FacetScores;
  const scores = Object.fromEntries(dimensionIds.map(id => [
    id, Math.round((facetScores[id].A + facetScores[id].B) / 2)
  ])) as Scores;
  return { scores, facetScores };
}

export function scoreLevel(score: number) {
  if (score < 40) return { label: "较少显现", level: "low" } as const;
  if (score < 60) return { label: "适度显现", level: "moderate" } as const;
  if (score < 80) return { label: "比较明显", level: "visible" } as const;
  return { label: "显著倾向", level: "strong" } as const;
}

export const pairThresholds = { low: 40, high: 65 } as const;
type PairState = "双向并存" | "欲望侧突出" | "调节资源突出" | "低显著度" | "中间状态";

export function pairBand(score: number) {
  return score >= pairThresholds.high ? "high" : score < pairThresholds.low ? "low" : "middle";
}

export function classifyPair(sinScore: number, virtueScore: number): PairState {
  const sin = pairBand(sinScore), virtue = pairBand(virtueScore);
  if (sin === "middle" || virtue === "middle") return "中间状态";
  if (sin === "high" && virtue === "high") return "双向并存";
  if (sin === "high") return "欲望侧突出";
  if (virtue === "high") return "调节资源突出";
  return "低显著度";
}

const pairReading = {
  P: ["在意自己的意见有分量，也给不同解释留位置。", "较在意意见或成果被认可；较少报告主动核对反馈的做法。", "更常考虑其他解释或尝试反馈建议；较少报告对个人分量或认可的需求。", "在这次答卷里，两种行为都较少显现，可以回看具体场合。"],
  E: ["比较可能很快出现，也不妨碍理解别人的处境并给予支持。", "和同伴比较的感受更鲜明；理解和支持他人的做法较少出现。", "更常报告理解和支持他人的做法；同伴较少成为自我评价的参照。", "比较和善意行动都不是这次答卷里鲜明的观察点。"],
  W: ["怒意可能来得快，同时也可能在别的场合容许等待，或把一次受阻的尝试做完。", "迅速动怒或脱口而出的反应更鲜明；等待和承受挫折的行为较少出现。", "更常报告能等待或把受阻的尝试做完；较少报告迅速动怒或冲动表达。", "可以分别回看哪些事会点燃怒意，哪些等待是能接受的。"],
  SL: ["启动或维持行动可能费力，同时也可能主动安排步骤，并在情况改变后继续。", "开始慢或容易搁置的体验更鲜明；分步执行或调整计划的做法较少出现。", "更常报告把计划转成行动并调整做法；启动或持续投入的阻力较少显现。", "与其急着归类，不妨比较哪种任务费力、哪种任务容易接续。"],
  GR: ["可以倾向保留资源或备选机会，也愿意主动分享余量和认可他人的贡献。", "保留优先权或更多选项更鲜明；主动分享与合作支持较少出现。", "更常报告分享资源或给出支持；保有优先权和更多选项的需求较少显现。", "优先权和分享可能随资源是否充足、合作关系如何而变化。"],
  GL: ["即时奖励有吸引力，也可以主动减少干扰、留出缓冲或安排收尾。", "追逐即时奖励或沉浸的体验更鲜明；主动设置缓冲与边界较少出现。", "更常报告给消遣设定边界；较少报告为了即时奖励而改变注意或安排。", "可以比较哪些愉悦会占据注意，哪些边界在日常里最有用。"],
  LU: ["会留意新的吸引和关注，也能根据意愿作决定并确认双方边界。", "新的吸引和被关注的体验更鲜明；区分意愿和表达界限的做法较少出现。", "更常报告确认自己和他人的意愿；较少报告被新鲜吸引或关注牵动。", "不必从分数推断关系态度，可以分开观察吸引出现和真正作决定的时刻。"]
} satisfies Record<Pair[0], readonly [string, string, string, string]>;

export function describePair(sin: Pair[0], state: PairState) {
  const index = { 双向并存: 0, 欲望侧突出: 1, 调节资源突出: 2, 低显著度: 3 } as const;
  return state === "中间状态"
    ? "至少一项位于中段。这两种行为可能随情境出现，请结合各自分数和子维度阅读。"
    : pairReading[sin][index[state]];
}

export const macroDescriptions = {
  双向并存型: "两侧各有至少两项达到 65 分。需求和调节资源都不只一种；观察它们各自在什么情境下出现，比给自己选一个标签更有用。",
  欲望侧突出型: "欲望侧至少两项达到 65 分，美德侧至多一项。本次回答里，几类需求或即时反应更鲜明；这不代表缺乏调节能力。",
  美德资源突出型: "美德侧至少两项达到 65 分，欲望侧至多一项。本次回答里，多种调节方式比较鲜明；这不表示你不曾感到冲动或矛盾。",
  多维交织型: "两侧各恰好一项达到 65 分。可以从这两个明确的观察点出发，看看它们何时交错、何时分别出现。",
  均衡探索型: "两侧都没有超过一项达到 65 分，且并非两侧各一项。没有形成多项突出的分布，不必硬把某个最高分当成身份。"
};

export function getArchetype(scores: Scores) {
  // Stable ties follow the published dimension order, not the shuffled question order.
  const rankedSins = [...sinIds].sort((a, b) => scores[b] - scores[a]);
  const rankedVirtues = [...virtueIds].sort((a, b) => scores[b] - scores[a]);
  const S = rankedSins.filter(id => scores[id] >= 65).length;
  const V = rankedVirtues.filter(id => scores[id] >= 65).length;
  const type: keyof typeof macroDescriptions = S >= 2 && V >= 2 ? "双向并存型"
    : S >= 2 && V <= 1 ? "欲望侧突出型"
    : V >= 2 && S <= 1 ? "美德资源突出型"
    : S === 1 && V === 1 ? "多维交织型"
    : "均衡探索型";
  const [sin] = rankedSins;
  const [virtue] = rankedVirtues;
  const label = (id: DimensionId, second: DimensionId) =>
    `${scores[id] >= 65 ? "较鲜明" : "未达到 65 分，不能视为明显倾向"}${scores[id] === scores[second] ? "，在同侧并列最高" : "，在同侧得分最高"}`;
  return {
    type, S, V, sin, virtue, rankedSins, rankedVirtues,
    title: `${dimensions[sin].strength} × ${dimensions[virtue].strength}`,
    description: `本次答卷中，「${dimensions[sin].name}」${label(sin, rankedSins[1])}；「${dimensions[virtue].name}」${label(virtue, rankedVirtues[1])}。这是两个观察点，不是人格定论。`
  };
}

export function buildResult(answers: Answers, completedAt: string) {
  const { scores, facetScores } = scoreQuiz(answers);
  return {
    testId: testConfig.id, answers: { ...answers }, scores, facetScores,
    pairAnalysis: pairs.map(([sin, virtue]) => ({
      sin, virtue, sinScore: scores[sin], virtueScore: scores[virtue],
      state: classifyPair(scores[sin], scores[virtue])
    })),
    archetype: getArchetype(scores), completedAt, questionOrderVersion: testConfig.questionOrderVersion
  };
}

export type QuizResult = ReturnType<typeof buildResult>;

export function describeDimension(id: DimensionId, score: number) {
  const def = dimensions[id];
  const { level } = scoreLevel(score);
  const phrases = {
    low: ["这一侧的倾向在本次回答中不突出。遇到合适情境仍可尝试：", "这个分数不代表你有这个盲区，只是在类似情境里可以留意："],
    moderate: ["这一侧可能视情境出现。出现时可借用它的积极一面：", "如果发现它在某些场合反复出现，可以留意："],
    visible: ["本次答卷中，这一侧比较明显。它可能帮助你：", "遇到压力或情境变化时，值得留意："],
    strong: ["这是本次答卷中较鲜明的倾向。在有选择余地时，它可能帮助你：", "当这种反应成为默认做法时，尤其值得留意："]
  }[level];
  return { ...def, positive: phrases[0] + def.positiveExpression, caution: phrases[1] + def.blindSpot };
}

export function describeFacets(id: DimensionId, scores: FacetScores[DimensionId]) {
  return facetIds.map(facetId => {
    const { name, cue } = dimensionFacets[id][facetId];
    return { id: facetId, name, cue, score: scores[facetId] };
  });
}

export function facetObservation(id: DimensionId, scores: FacetScores[DimensionId]) {
  const [a, b] = describeFacets(id, scores);
  if (a.score === b.score) return `「${a.name}」和「${b.name}」在这份答卷里同分，可以分别观察它们出现的情境。`;
  const [higher, lower] = a.score > b.score ? [a, b] : [b, a];
  return `这次「${higher.name}」比「${lower.name}」得分高，两种行为值得分开看。`;
}

export function closingText({ scores, facetScores, archetype: { rankedSins, rankedVirtues } }: QuizResult) {
  const label = (id: DimensionId) => `${dimensions[id].name} ${scores[id]} 分`;
  const [sin, nextSin] = rankedSins;
  const [virtue, nextVirtue] = rankedVirtues;
  return `欲望侧得分靠前的是「${label(sin)}」与「${label(nextSin)}」；美德侧是「${label(virtue)}」与「${label(nextVirtue)}」。排名不等于明显倾向。${facetObservation(sin, facetScores[sin])} ${facetObservation(virtue, facetScores[virtue])} 可以从最近的一件小事回看：${dimensions[sin].reflectionPrompt} 再换一个角度问自己：${dimensions[virtue].reflectionPrompt}`;
}
