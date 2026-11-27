import type { Token } from "@/experiments/rule-breaker/engine";
import type { Locale } from "@/lib/locale";

const chineseTokens: Record<Token, string> = {
  MOTE: "微点", WALL: "墙壁", BOX: "箱子", STAR: "星星", IS: "是",
  CONTROL: "控制", BLOCK: "阻挡", PUSH: "可推", GOAL: "目标"
};

export function wordLabel(locale: Locale, token: Token) {
  return locale === "en" ? token : chineseTokens[token];
}
