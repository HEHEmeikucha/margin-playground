import { testConfig } from "./config";
import { sinIds, virtueIds, type DimensionId, type QuizResult } from "./model";
import { makeQuizEdition } from "./presentation";
import type { Locale } from "../../lib/locale";

export function shareSummary(result: QuizResult, locale: Locale = "zh-CN") {
  const copy = makeQuizEdition(locale);
  const archetype = copy.archetype(result);
  const scoreLine = (ids: readonly DimensionId[]) =>
    ids.map(id => `${copy.traits[id].name} ${result.scores[id]}`).join(" / ");
  return locale === "en"
    ? `${copy.title} | ${archetype.title} (${archetype.type})\n${archetype.description}\n${copy.sides.sin}: ${scoreLine(sinIds)}\n${copy.sides.virtue}: ${scoreLine(virtueIds)}\n${testConfig.id} / V2 · For self-reflection, not diagnosis`
    : `${copy.title}｜${archetype.title}（${archetype.type}）\n${archetype.description}\n七宗罪：${scoreLine(sinIds)}\n七美德：${scoreLine(virtueIds)}\n${testConfig.id} / V2 · 趣味探索，非心理诊断`;
}

export async function saveShareCard(result: QuizResult, source: HTMLElement, locale: Locale = "zh-CN") {
  const en = locale === "en";
  const copy = makeQuizEdition(locale);
  const archetype = copy.archetype(result);
  await document.fonts.ready;
  const card = document.createElement("canvas");
  card.width = 1080;
  card.height = 1350;
  const context = card.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  const ctx = context;
  const system = getComputedStyle(source);
  function token(name: string) {
    const value = system.getPropertyValue(name).trim();
    if (!value) throw new Error(`Missing share-card token ${name}`);
    return value;
  }
  const paper = token("--v3-paper"), ink = token("--v3-ink"), cobalt = token("--v3-cobalt");
  const pink = token("--v3-pink"), lime = token("--v3-lime"), lavender = token("--v3-lavender");
  const display = token("--v3-display"), body = token("--v3-body"), mono = token("--v3-mono");
  function write(text: string, x: number, y: number, size: number, font = body, weight = 400, color = ink) {
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }
  function panel(x: number, y: number, width: number, height: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);
  }
  function fit(text: string, x: number, y: number, size: number, width: number, color = ink) {
    ctx.font = `800 ${size}px ${display}`;
    const measured = ctx.measureText(text).width;
    if (measured > width) ctx.font = `800 ${Math.floor(size * width / measured)}px ${display}`;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y, width);
  }
  function wrap(text: string, x: number, top: number, width: number, bottom: number) {
    const pieces = en ? text.split(" ") : [...text];
    for (let size = 31; size >= 18; size--) {
      ctx.font = `400 ${size}px ${body}`;
      const advance = Math.round(size * 1.5);
      const lines: string[] = [];
      let line = "";
      for (const piece of pieces) {
        const joined = `${line}${line && en ? " " : ""}${piece}`;
        if (line && ctx.measureText(joined).width > width) {
          lines.push(line);
          line = piece;
        } else line = joined;
      }
      if (line) lines.push(line);
      if (top + (lines.length - 1) * advance > bottom) continue;
      lines.forEach((item, index) => write(item, x, top + index * advance, size));
      return;
    }
    throw new Error("Share card summary does not fit");
  }
  function star(x: number, y: number) {
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8 - Math.PI / 2;
      const radius = i % 2 ? 24 : 56;
      const px = x + Math.cos(angle) * radius, py = y + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = lime;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, card.width, card.height);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 1016, 1286);
  write(`MARGIN TEST LAB  /  ${testConfig.id}`, 65, 91, 23, mono, 500);
  panel(65, 118, 950, 248, cobalt);
  write(en ? "FOURTEEN TRAITS  /  DEEP EDITION V2" : "十四维人格光谱  /  DEEP EDITION V2", 97, 181, 26, mono, 500, paper);
  if (en) {
    fit("Seven Deadly Sins", 92, 252, 67, 736, paper);
    fit("× Seven Virtues", 92, 318, 67, 736, paper);
  } else fit(copy.title, 92, 300, 91, 736, paper);
  star(911, 236);

  write(archetype.type, 65, 425, 29, mono, 500, cobalt);
  if (en) {
    const { sin, virtue } = result.archetype;
    fit(copy.traits[sin].strength, 62, 489, 52, 947);
    fit(`× ${copy.traits[virtue].strength}`, 62, 541, 52, 947);
  } else fit(archetype.title, 62, 517, 71, 947);
  wrap(archetype.description, 65, 582, 947, 722);

  const columns = [
    { ids: sinIds, heading: `01  /  ${copy.sides.sin}`, x: 65, tone: pink },
    { ids: virtueIds, heading: `02  /  ${copy.sides.virtue}`, x: 551, tone: lime }
  ];
  for (const { ids, heading, x, tone } of columns) {
    panel(x, 741, 463, 76, tone);
    fit(heading, x + 21, 790, 35, 421);
    ids.forEach((id, i) => {
      const top = 835 + i * 54;
      ctx.fillStyle = i % 2 ? paper : lavender;
      ctx.fillRect(x, top, 463, 48);
      write(copy.traits[id].name, x + 14, top + 32, 28, body, 700);
      ctx.save();
      ctx.textAlign = "right";
      write(String(result.scores[id]), x + 445, top + 32, 27, mono, 500);
      ctx.restore();
    });
  }
  write(en ? "For entertainment and self-reflection · Not a diagnosis" : "仅供娱乐与自我反思 · 非心理诊断", 65, 1276, 24, body, 500);

  const blob = await new Promise<Blob>((resolve, reject) => {
    card.toBlob(value => value ? resolve(value) : reject(new Error("PNG export failed")), "image/png");
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  try {
    link.href = url;
    link.download = `${testConfig.id}${en ? "-en" : ""}.png`;
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}
