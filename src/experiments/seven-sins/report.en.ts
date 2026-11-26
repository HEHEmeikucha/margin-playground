import type { DimensionId } from "./model";

function trait(name: string, strength: string, description: string, positiveExpression: string, blindSpot: string, daily: string, reflectionPrompt: string) {
  return { name, strength, description, positiveExpression, blindSpot, daily, reflectionPrompt };
}

export const englishDimensions = {
  P: trait("Pride", "Self-assertion", "How much weight you expect your opinion to carry and how much recognition matters to you.", "State your judgment confidently and let your contribution be seen.", "Treating the attention an opinion gets as proof that it is right.", "Notice how much say you want in a shared decision and how you react when a contribution goes unmentioned.", "How would I judge this work if no one knew I did it?"),
  H: trait("Humility", "Openness to revision", "Acknowledging the limits of what you know, taking feedback, and revising a view.", "Admit what you don't know and learn from specific feedback.", "Giving so much weight to outside opinions that you discount your own experience and contributions.", "Notice whether you hear a correction out before explaining or changing your approach.", "Which part of this feedback is useful? Which part of my original judgment still holds?"),
  E: trait("Envy", "Awareness of comparison", "Sensitivity to comparison with people in similar circumstances and to advantages they gain.", "Use comparison to notice goals you genuinely care about.", "Treating someone else's progress as the only measure of your worth.", "Notice where your attention goes when a peer makes progress.", "Do I want their result, or what that result represents?"),
  K: trait("Kindness", "Consideration for others", "Noticing what others are going through and responding with understanding and goodwill.", "Make room for different experiences and help overlooked people take part.", "Looking after others at the expense of your own capacity.", "Notice how you interpret and respond when someone is excluded or makes a mistake.", "What can I offer without going past my own limits?"),
  W: trait("Wrath", "Emotional responsiveness", "How quickly frustration, misunderstanding, or unfairness sparks anger and how quickly you express it.", "Notice unfairness or a crossed boundary and name what's wrong.", "Responding sharply before you've made your intention clear.", "Notice your first reaction when a small problem keeps recurring or a disagreement is misunderstood.", "If I waited a little before answering, what would I most want to communicate?"),
  PA: trait("Patience", "Steadiness while waiting", "Finishing an attempt despite setbacks and accepting a wait when there's no immediate payoff.", "Give a difficult attempt a fair chance, or turn to something useful while you wait.", "Confusing the ability to wait with an obligation to put up with something.", "Notice what you do next when plans are blocked or results haven't been announced.", "Is this worth waiting for, or is it time to agree on a new deadline?"),
  SL: trait("Sloth", "Choosing where to act", "Putting off or avoiding action when motivation is low or a deadline is missing.", "Spot pointless busyness and distinguish rest from taking on work without a reason.", "Putting off a necessary first step again and again.", "Notice how you start or stop a time-consuming or unappealing task.", "What's the smallest step I could take today without waiting for motivation?"),
  D: trait("Diligence", "Sustained effort", "Turning plans into steps and keeping at them after the novelty wears off.", "Break a complex goal into actions you can carry out and review.", "Confusing persistence with overwork and forgetting to make room for rest.", "Notice whether you follow through when a task gets repetitive or nobody is checking.", "Would it help more to keep going or to adjust the plan?"),
  GR: trait("Greed", "Resource awareness", "Holding on to an advantage and seeking more when opportunities or resources are limited.", "Notice scarcity, risk, and what you might need later.", "Continuing to accumulate after you already have enough.", "Notice how you decide what's enough when opportunities are allocated or rewards come in.", "If taking a little more would affect someone else, where would I draw the line?"),
  GE: trait("Generosity", "Willingness to share", "Willingness to give others resources, time, experience, and credit.", "Acknowledge other people's contributions and make it easier to support one another.", "Taking on too much when you have little to spare.", "Notice what you share when resources are limited or a collaboration ends.", "What could I give that would help them and still be sustainable for me?"),
  GL: trait("Gluttony", "Enjoying the moment", "Extending an enjoyable experience or finding it hard to stop when the reward is immediate.", "Recognize what gives you pleasure, rest, or a change of pace.", "Using short-term rewards to cover other needs or going past the plan.", "Notice what keeps you scrolling, shopping, or playing after you meant to stop.", "Do I need more stimulation or a different kind of rest?"),
  TE: trait("Temperance", "Setting your own pace", "Setting limits on easy-to-overdo activities and adjusting them around longer-term plans.", "Choose a duration, budget, or stopping point before you need it.", "Turning moderation into a rigid restriction.", "Notice whether you revisit your time or budget when an immediate reward comes up.", "Which limit is helping me, and which one no longer serves a purpose?"),
  LU: trait("Lust", "Curiosity about attraction", "Attention to new attraction, the experience of being noticed, and novel encounters. This does not assess sexual orientation or behavior.", "Stay curious about people and experiences without rushing to label every attraction.", "Following a new feeling while overlooking existing plans or commitments.", "Notice where your attention goes when unexpected interest or attraction appears.", "Do I want to feel this, or do I actually want something to change?"),
  CH: trait("Chastity", "Autonomy and boundaries", "Making choices about intimacy according to your own wishes and boundaries. This is not about moral purity.", "Say clearly what you do and don't want, and respect what the other person chooses.", "Letting a firm boundary turn into a blanket refusal to communicate or negotiate.", "Notice how you tell wishes, pressure, and commitment apart when someone gives you attention or extends an invitation.", "Would I make the same choice if I weren't worried about losing the attention?")
} satisfies Record<DimensionId, ReturnType<typeof trait>>;

export const englishPairs = {
  P: [
    "You may care that your opinion carries weight while still making room for other explanations.",
    "Having your views or work recognized stands out more. You report fewer instances of actively checking feedback.",
    "You more often consider another explanation or try out feedback, with less emphasis on your own standing or recognition.",
    "Neither behavior stands out in this response. It may help to look at specific occasions."
  ],
  E: [
    "Comparison may happen quickly without getting in the way of understanding or supporting others.",
    "Comparison with peers stands out more, while acts of understanding and support appear less often.",
    "You report more understanding and support, and peers are less often a yardstick for how you assess yourself.",
    "Neither comparison nor kind action stands out as a clear pattern in this response."
  ],
  W: [
    "Anger may come quickly in some situations while you can wait or finish a difficult attempt in others.",
    "Quick anger or speaking before thinking stands out more; waiting and tolerating setbacks appear less often.",
    "You more often report waiting or finishing a difficult attempt, and less often report quick anger or impulsive expression.",
    "Consider separately what tends to spark anger and what kinds of waiting you can accept."
  ],
  SL: [
    "It may take effort to start or keep going, even as you plan practical steps and find ways to resume when things change.",
    "A slow start or putting a task aside stands out more; breaking it into steps or changing the plan appears less often.",
    "You more often turn plans into action and adjust them as needed, with fewer signs of getting stuck at the start or along the way.",
    "Instead of picking a label, compare which tasks take effort and which are easy to pick back up."
  ],
  GR: [
    "You may want to keep resources or backup options while still willingly sharing what you have to spare and crediting others.",
    "Keeping priority or extra options stands out more; sharing and offering help are less apparent.",
    "You report more sharing and support, with less need to retain priority or keep extra options.",
    "Priority and sharing may depend on what's available and whom you're working with."
  ],
  GL: [
    "Immediate rewards may be appealing even when you take steps to reduce distractions, build in a pause, or arrange when to stop.",
    "Seeking quick rewards or getting absorbed stands out more; active pauses and limits appear less often.",
    "You more often report setting limits for leisure, and less often report an immediate reward drawing you away from a plan.",
    "Compare which pleasures draw your attention and which everyday limits help you most."
  ],
  LU: [
    "You may notice new attraction and attention while still deciding what you want and checking each person's boundaries.",
    "New attraction and the feeling of being noticed stand out more; distinguishing your wishes and expressing limits appear less often.",
    "You more often check what you and the other person actually want, and less often report being pulled in by novelty or attention.",
    "There's no need to infer an attitude about relationships. Look separately at moments of attraction and moments of decision."
  ]
} as const;

export const englishMacro = {
  双向并存型: ["Both sides stand out", "At least two scores on each side reached 65. You reported multiple desires and ways of regulating them. The situations where they appear say more than a single label."],
  欲望侧突出型: ["Desires stand out", "At least two sin-side scores reached 65, compared with at most one on the virtue side. Several needs or quick reactions stand out in these answers. That doesn't imply a lack of self-regulation."],
  美德资源突出型: ["Virtue resources stand out", "At least two virtue-side scores reached 65, compared with at most one on the sin side. Several ways of regulating behavior stand out. That doesn't mean impulses or mixed feelings are absent."],
  多维交织型: ["Two distinct standouts", "Exactly one score on each side reached 65. Use them as two starting points: when do they appear together, and when do they show up separately?"],
  均衡探索型: ["No concentrated pattern", "Neither side had more than one score at 65 or higher, and not both sides had one. No broad pattern stands out, so there's no need to turn the highest score into an identity."]
} as const;

export const englishPairStates = {
  双向并存: ["Both high", 0],
  欲望侧突出: ["Sin side high", 1],
  调节资源突出: ["Virtue side high", 2],
  低显著度: ["Both low", 3],
  中间状态: ["Middle range", -1]
} as const;

export const englishScoreLevels = { low: "Less evident", moderate: "Moderately evident", visible: "Noticeable", strong: "Clearly evident" } as const;
