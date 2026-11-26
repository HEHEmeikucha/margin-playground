import type { DimensionId } from "./model";
import type { FacetId } from "./question-bank";

function facet(name: string, cue: string, first: string, second: string) {
  return { name, cue, items: [first, second] as const };
}

export const englishFacets = {
  P: {
    A: facet("Sense of self-importance", "How much weight you think your voice should carry in a shared decision.",
      "Even when everyone on the team knows equally much about a situation, I still feel my opinion should carry more weight.",
      "When friends make a decision together, I don't think I should have the final say, even if the decision matters more to me."),
    B: facet("Need for recognition", "How much being noticed adds to the value of an achievement.",
      "When a long-term effort starts to pay off, I feel less accomplished if people whose opinions matter to me don't acknowledge it.",
      "When I think back on something I did well, I can take satisfaction in it even if no one mentions it.")
  },
  H: {
    A: facet("Openness to other interpretations", "Leaving room for uncertainty and other explanations when you have incomplete information.",
      "When I come across an unfamiliar topic, I first distinguish what I know from what I'm guessing.",
      "When someone whose experiences differ from mine tells me about an event, I'm willing to consider that their explanation might make sense too."),
    B: facet("Receptiveness to feedback", "Finding something concrete to check or change in feedback.",
      "When someone tells me my approach isn't working, I ask for a specific example so I can understand the problem.",
      "If someone points out a specific problem while I'm practicing a skill, I try a different approach the next time I practice.")
  },
  E: {
    A: facet("Sensitivity to social comparison", "How readily people in similar circumstances become a yardstick for your own progress.",
      "When I hear that someone with about as much experience as I have has made progress, I quickly compare their progress with mine.",
      "After hearing how people my age are doing, I sometimes change how I judge my own performance."),
    B: facet("Relative deprivation", "Feeling that you received less when someone else gained something.",
      "When someone who started out in a similar position gets an extra opportunity, I feel like I've lost out even if my own opportunities haven't changed.",
      "When I notice that others in my circle get invited more often, I easily feel as if some attention that should have gone to me went to them.")
  },
  K: {
    A: facet("Empathy", "Considering the other person's circumstances when making sense of their reaction.",
      "When a friend reacts more strongly than I expected, I try to understand what they were worried about at the time.",
      "When someone goes quiet during a discussion, I usually interpret their silence based only on how I was feeling at the time."),
    B: facet("Taking kind action", "Doing something concrete after noticing what another person is going through.",
      "When I notice someone being left out of a group conversation, I bring up a specific topic to invite them in.",
      "When someone close to me is having a hard time, I first ask what kind of support they need right now.")
  },
  W: {
    A: facet("Anger sensitivity", "How quickly an obstacle or a perceived slight sparks anger.",
      "When the same small problem happens several times in quick succession, my anger flares up suddenly.",
      "When someone else gets first choice and I think the order is unfair, I usually don't get angry right away."),
    B: facet("Impulsive expression", "Expressing anger in your tone or a message before thinking it through.",
      "When I feel misunderstood in a conversation, I sometimes raise my voice before I've figured out what I want to say.",
      "In an argument with someone close to me, I've sent a message in the heat of the moment and wished later that I could rewrite it.")
  },
  PA: {
    A: facet("Frustration tolerance", "Seeing a current attempt through rather than abandoning it after a setback.",
      "When I get stuck on the same step while learning something, I can finish my current attempt before deciding what to change.",
      "When a plan I've made with someone changes at the last minute, I readily feel that the whole plan is no longer workable."),
    B: facet("Willingness to wait", "Accepting a wait when the payoff isn't immediate.",
      "When I can get a smaller benefit now or something more useful later, I'm willing to wait.",
      "When I know results will be announced at the agreed time, I can turn my attention to the next thing in the meantime.")
  },
  SL: {
    A: facet("Difficulty getting started", "The gap between knowing what needs doing and taking the first step.",
      "When I need to start an unfamiliar task, I often go back and forth between resources for a long time without taking the first step.",
      "When a small task requires me to contact someone first, I often keep thinking about what to say without sending a message for a long time."),
    B: facet("Difficulty staying engaged", "How repetition or interruptions can leave a task unfinished.",
      "When a long-term plan reaches a point where I can't see progress, I start missing some steps even though I'm still working on it.",
      "While doing something tedious, I often switch to an easier task and then forget to come back.")
  },
  D: {
    A: facet("Proactive execution", "Turning an intention into a concrete action plan.",
      "After deciding to build a habit, I set a specific time for my first attempt.",
      "When I get a task with a broad goal, I first write down one small step I can actually complete."),
    B: facet("Keeping an effort going", "Finding ways to continue when circumstances change.",
      "When I have less time than expected, I narrow the scope of what I planned to finish and keep the most important part.",
      "When an approach hasn't worked several times in a row, I rarely write down an alternative to try next time.")
  },
  GR: {
    A: facet("Preference for control of resources", "Preferring priority access or control over allocation.",
      "Even when everyone could take turns with a shared item and nobody uses it much, I'd still prefer to have first access.",
      "When planning an event together, I prefer to control the resources we have discretion over, even if someone else could manage them just as well."),
    B: facet("Keeping extra options", "Holding on to more opportunities after your needs have been met.",
      "Even after I've secured a suitable spot, I prefer to hold on to any other spots I can pursue if the rules allow it.",
      "When I see a limited-time offer that I have no real use for, I usually don't rush to claim it just in case.")
  },
  GE: {
    A: facet("Resource sharing", "Helping others benefit from what you have to spare or have learned.",
      "When I have more of something than I can use, I think to ask if anyone happens to need it.",
      "Once I've figured out a useful method, I'm willing to organize it into something others can use directly."),
    B: facet("Giving in collaboration", "Offering practical help or acknowledging what others contributed.",
      "When joint work is praised, I make a point of saying which parts other people did.",
      "When someone has a last-minute difficulty on a shared project, I'm willing to take on a small task if I have the capacity.")
  },
  GL: {
    A: facet("Seeking an immediate reward", "Using a readily available pleasure to change how you feel in the moment.",
      "When I feel down, I often reach for short videos, a quick game, or a snack without thinking, so I can feel a little better right away.",
      "When two leisure activities both appeal to me, I tend to choose the one that will be fun right away."),
    B: facet("Getting absorbed beyond the plan", "Becoming so absorbed in an enjoyable activity that other needs fall out of view.",
      "When I'm caught up in a good conversation at a gathering, sometimes I don't realize I've missed something I committed to until someone reminds me.",
      "Even when I'm absorbed in a favorite pastime, I usually notice if it's crowding out time I'd set aside for other goals.")
  },
  TE: {
    A: facet("Managing impulses", "Changing your surroundings or allowing a pause before acting on an urge.",
      "When I'm deciding whether to buy something I suddenly want, I give it some time before looking at it again.",
      "When I need to focus for a while, I first turn off notifications likely to distract me."),
    B: facet("Setting and keeping limits", "Setting a usable limit and giving yourself a concrete way to stop.",
      "When I plan to spend money on entertainment, I set a separate budget for it before taking it out of other expenses.",
      "When I want to finish a leisure activity on time, I rarely give myself a specific next action, like turning off my device and getting ready for bed.")
  },
  LU: {
    A: facet("Sensitivity to new attraction", "How easily a new interpersonal attraction catches and holds your attention.",
      "When I first meet someone, a distinctive way of speaking or carrying themselves can catch my attention immediately.",
      "After meeting someone who caught my eye, I later think back to the details that drew me to them."),
    B: facet("Seeking attention and novelty", "How much feeling noticed leads you to seek further interaction.",
      "After receiving unexpected praise or attention, I often want to find another interaction like it.",
      "When I feel like I haven't been noticed much lately, I sometimes seek out a social setting where I might feel noticed again.")
  },
  CH: {
    A: facet("Acting on your own wishes", "Telling your own wishes apart from others' expectations before making an intimate choice.",
      "When a relationship is about to move to the next step, I first ask myself whether I genuinely want that right now.",
      "When I look back on decisions in a relationship, I usually can't tell which were what I wanted and which were just going along with someone else."),
    B: facet("Boundaries in close relationships", "Checking and expressing limits when someone else's pace or comfort level differs from yours.",
      "If someone seems uncomfortable with a personal topic, I first check whether they want to keep talking about it.",
      "When someone close to me and I have different comfort levels about a private matter, I tell them what I'm comfortable with.")
  }
} satisfies Record<DimensionId, Record<FacetId, ReturnType<typeof facet>>>;
