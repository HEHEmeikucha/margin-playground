import { useEffect, useRef, useState } from "react";
import type { QuizResult } from "@/experiments/seven-sins/model";
import { saveShareCard, shareSummary } from "@/experiments/seven-sins/share-card";
import { makeQuizEdition } from "@/experiments/seven-sins/presentation";
import { useEdition } from "../../edition";
import Link from "../../print-link";
import studio from "../../studio/studio.module.css";
import styles from "./seven-sins.module.css";

const quiet = `${studio.button} ${studio.quiet}`;

export function ShareResult({ result, onRestart, onCover, onClear }: {
  result: QuizResult;
  onRestart: () => void;
  onCover: () => void;
  onClear: () => void;
}) {
  const locale = useEdition();
  const text = (zh: string, en: string) => locale === "en" ? en : zh;
  const archetype = makeQuizEdition(locale).archetype(result);
  const section = useRef<HTMLElement>(null);
  const copyField = useRef<HTMLTextAreaElement>(null);
  const [manual, setManual] = useState("");
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!manual) return;
    copyField.current?.focus();
    copyField.current?.select();
  }, [manual]);

  async function copy(value: string, label: string) {
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(value);
        setManual("");
        setFeedback(text(`已复制${label}。`, `Copied ${label}.`));
        return;
      } catch {
        setFeedback(text("未获得剪贴板权限，可以手动复制下方文字。", "Clipboard permission was denied. You can copy the text below."));
      }
    } else {
      setFeedback(text("此浏览器无法直接访问剪贴板，可以手动复制下方文字。", "Clipboard access is unavailable. You can copy the text below."));
    }
    if (manual === value) {
      copyField.current?.focus();
      copyField.current?.select();
    } else setManual(value);
  }

  return (
    <section ref={section} aria-labelledby="sins-share">
      <p className={studio.meta}>06 / TAKE A PRINT</p>
      <h3 id="sins-share" className={studio.heading}>{text("带走一份印样", "Take a print with you")}</h3>
      <p>{text("图片含组合、简述与十四项得分，不含你的单题答案。", "The image shows your combination, a short reading, and fourteen scores, not your individual answers.")}</p>
      <div className={styles.actions}>
        <button className={studio.button} type="button" disabled={saving} onClick={async () => {
          if (!section.current) return;
          setSaving(true);
          try {
            await saveShareCard(result, section.current, locale);
            setFeedback(text("已发起 PNG 下载。", "PNG download started."));
          } catch {
            setFeedback(text("暂时无法保存图片。你可以重试，或先复制结果摘要。", "The image couldn't be saved. Try again, or copy the result summary instead."));
          } finally {
            setSaving(false);
          }
        }}>{saving ? text("正在制作分享卡", "Making the share card") : text("保存分享卡 PNG", "Download share card PNG")}</button>
        <button className={quiet} type="button" onClick={() => copy(archetype.title, text("组合名称", "combination name"))}>{text("复制组合名称", "Copy combination name")}</button>
        <button className={quiet} type="button" onClick={() => copy(shareSummary(result, locale), text("结果摘要", "result summary"))}>{text("复制结果摘要", "Copy result summary")}</button>
      </div>
      <p className={styles.statusLine} role="status">{feedback}</p>
      {manual && <textarea ref={copyField} className={`${studio.field} ${styles.manualCopy}`} aria-label={text("可手动复制的结果文字", "Result text to copy manually")} rows={5} value={manual} readOnly />}
      <div className={styles.actions}>
        <button className={quiet} type="button" onClick={onRestart}>{text("重新测试", "Retake the test")}</button>
        <button className={studio.link} type="button" onClick={onCover}>{text("返回测试封面", "Back to the test cover")}</button>
        <Link className={studio.link} href="/">{text("返回 MARGIN", "Back to MARGIN")}</Link>
        <button className={studio.link} type="button" onClick={onClear}>{text("清除测试记录", "Clear test records")}</button>
      </div>
    </section>
  );
}
