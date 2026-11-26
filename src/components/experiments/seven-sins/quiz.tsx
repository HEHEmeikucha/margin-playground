"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { testConfig } from "@/experiments/seven-sins/config";
import { buildResult, questions, questionsById, type Answer } from "@/experiments/seven-sins/model";
import { makeQuizEdition } from "@/experiments/seven-sins/presentation";
import { clearSavedQuiz, emptyQuiz, newDraft, readLegacyQuiz, readSavedQuiz, saveQuiz, type Draft, type LegacyQuiz, type SavedQuiz } from "@/experiments/seven-sins/storage";
import { PrintNotice, Register } from "../../studio/studio-ui";
import studio from "../../studio/studio.module.css";
import styles from "./seven-sins.module.css";
import { LegacyQuizReport, QuizReport } from "./report";
import { useEdition } from "../../edition";

type Stage = "cover" | "instructions" | "question" | "confirm" | "generating" | "report" | "legacy-report";
const coverSrc = "/images/margin-v3/seven-sins.svg";
const quiet = `${studio.button} ${studio.quiet}`;

export function SevenSinsQuiz() {
  const locale = useEdition();
  const en = locale === "en";
  const text = (zh: string, english: string) => en ? english : zh;
  const copy = makeQuizEdition(locale);
  const [saved, setSaved] = useState(emptyQuiz);
  const [stage, setStage] = useState<Stage>("cover");
  const [ready, setReady] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [notice, setNotice] = useState<"read" | "save" | "clear" | null>(null);
  const [legacy, setLegacy] = useState<LegacyQuiz | null>(null);
  const [legacyError, setLegacyError] = useState(false);
  const [roundError, setRoundError] = useState(false);
  const flow = useRef<HTMLDivElement>(null);
  const clearPanel = useRef<HTMLElement>(null);
  const shouldFocus = useRef(false);
  const { draft, last } = saved;
  const question = draft && questionsById.get(draft.order[draft.index]);
  const answered = draft ? Object.keys(draft.answers).length : 0;

  useEffect(() => {
    try {
      setSaved(readSavedQuiz(window.localStorage));
    } catch {
      setNotice("read");
    }
    try {
      setLegacy(readLegacyQuiz(window.localStorage));
    } catch {
      setLegacyError(true);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!shouldFocus.current || stage === "generating") return;
    shouldFocus.current = false;
    flow.current?.querySelector<HTMLElement>("[data-quiz-focus]")?.focus();
  }, [stage, draft?.index]);

  useEffect(() => {
    if (clearing) clearPanel.current?.focus();
  }, [clearing]);

  useEffect(() => {
    if (stage !== "generating") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setStage("report"), reduce ? 0 : 180);
    return () => window.clearTimeout(timer);
  }, [stage]);

  function go(next: Stage) {
    shouldFocus.current = true;
    setClearing(false);
    setRoundError(false);
    setStage(next);
  }

  function store(next: SavedQuiz) {
    setSaved(next);
    try {
      saveQuiz(window.localStorage, next);
      setNotice(null);
    } catch {
      setNotice("save");
    }
  }

  function updateDraft(next: Draft) {
    store({ draft: next, last });
  }

  function begin() {
    updateDraft(newDraft());
    go("question");
  }

  function select(answer: Answer) {
    if (!draft || !question) return;
    updateDraft({ ...draft, answers: { ...draft.answers, [question.id]: answer } });
  }

  function move(index: number) {
    if (!draft) return;
    shouldFocus.current = true;
    updateDraft({ ...draft, index });
  }

  function review() {
    if (!draft || answered !== questions.length) return;
    updateDraft({ ...draft, reviewing: true });
    go("confirm");
  }

  function complete() {
    if (!draft || answered !== questions.length) return;
    let last: NonNullable<SavedQuiz["last"]>;
    try {
      last = buildResult(draft.answers, new Date().toISOString());
    } catch {
      setRoundError(true);
      return;
    }
    store({ draft: null, last });
    go("generating");
  }

  function clear() {
    try {
      clearSavedQuiz(window.localStorage);
      setSaved(emptyQuiz);
      setLegacy(null);
      setLegacyError(false);
      setNotice(null);
      setClearing(false);
      if (stage === "cover") flow.current?.querySelector<HTMLElement>("[data-quiz-focus]")?.focus();
      else go("cover");
    } catch {
      setNotice("clear");
    }
  }

  return (
    <div className={styles.flow} ref={flow} lang={locale} data-quiz-stage={stage}>
      <p className={styles.statusLine} role="status">{notice && {
        read: text("无法读取本地记录。你可以开始新测试，也可以清除旧记录。", "Local records couldn't be read. You can start a new test or clear the old records."),
        save: text("此浏览器无法保存测试记录。本次可以继续，但刷新或关闭页面后可能无法恢复。", "This browser couldn't save your progress. You can continue, but it may not be recoverable after refreshing or closing the page."),
        clear: text("无法清除本地记录。你仍可在浏览器设置中手动清除本站数据。", "Local records couldn't be cleared. You can still remove this site's data in your browser settings.")
      }[notice]}</p>
      {stage === "cover" && (
        <div className={styles.cover}>
          <div className={styles.coverCopy}>
            <p className={`${styles.ticket} ${studio.meta}`}><Register /> MARGIN TEST LAB / 002</p>
            <h2 data-quiz-focus tabIndex={-1} className={studio.heading}>{text("十四维人格光谱", "A spectrum of fourteen traits")}</h2>
            <p className={studio.lede}>{text("欲望与调节不是一条轴的两端。回看最近三个月的日常选择，看看十四种倾向如何同时出现。",
              "Desire and self-regulation aren't opposite ends of a scale. Look back at your choices over the past three months and see how fourteen tendencies can coexist.")}</p>
            <p className={`${studio.meta} ${styles.factLine}`}><span className={studio.status}>{text("56 道题", "56 questions")}</span><span className={studio.status}>{testConfig.minutes} {text("分钟", "minutes")}</span><span className={studio.status}>DEEP EDITION / V2</span></p>
            {legacyError && <p role="status">{text("无法读取 V1 本地记录；不影响新版作答。", "Local V1 records couldn't be read. You can still take V2.")}</p>}
            {legacy?.hasDraft && <p>{text("V1 草稿未删除，但题目已更新，不能续答到 V2。", "Your V1 draft hasn't been deleted, but it can't be resumed in V2 because the questions changed.")}</p>}
            <div className={styles.actions}>
              {draft
                ? <button className={studio.button} type="button" onClick={() => go(draft.reviewing ? "confirm" : "question")}>{text(`继续答题（${answered} / ${questions.length}）`, `Resume (${answered} / ${questions.length})`)}</button>
                : <button className={studio.button} type="button" onClick={() => go("instructions")} disabled={!ready}>{text("开始测试", "Start the test")}</button>}
              {last && <button className={quiet} type="button" onClick={() => go("report")}>{text("查看上次结果", "View last result")}</button>}
              {legacy?.scores && <button className={quiet} type="button" onClick={() => go("legacy-report")}>{text("查看 V1 分数", "View V1 scores")}</button>}
              {(draft || last || legacy || legacyError || notice) && <button className={studio.link} type="button" onClick={() => setClearing(true)}>{text("清除测试记录", "Clear test records")}</button>}
            </div>
          </div>
          <figure className={styles.coverArt}>
            <Image src={coverSrc} alt="" width={720} height={560} />
            <figcaption className={studio.meta}>PLATE 02 / {text("两面，同一副天平", "Two sides, one scale")}</figcaption>
          </figure>
        </div>
      )}
      {stage === "instructions" && (
        <section className={styles.reading} aria-labelledby="sins-instructions">
          <p className={studio.meta}>01 / BEFORE YOU BEGIN</p>
          <h2 id="sins-instructions" data-quiz-focus tabIndex={-1} className={studio.heading}>{text("先读一页说明", "A note before you begin")}</h2>
          <p>{text("请按最近三个月的大多数实际表现选择，不用猜哪项更好。每题五个选项，每次只显示一题，可以回到前面修改。",
            "Think about how you actually behaved most of the time over the past three months, not what looks like the better answer. There are five choices per question. You'll see one question at a time and can go back to change an answer.")}</p>
          <p>{text("每个维度由两个行为侧面等权计分。同一组的七宗罪与七美德分数互不抵消，可以同时高，也可以同时低。进度与结果只存于此浏览器，不会发送答案。",
            "Two equally weighted facets make up each trait. The two scores in a pair don't cancel each other out: both can be high or both can be low. Your progress and result stay in this browser; we don't send your answers anywhere.")}</p>
          <PrintNotice title={text("关于这份测试", "About this test")}>{copy.disclaimer}</PrintNotice>
          {draft && <p>{text("开始一轮新测试将替换未完成的答卷，不会删除上次完成的报告。", "Starting a new round replaces the unfinished draft but keeps your last completed report.")}</p>}
          <div className={styles.actions}><button className={studio.button} type="button" onClick={begin}>{text("进入答题", "Begin answering")}</button><button className={quiet} type="button" onClick={() => go("cover")}>{text("返回封面", "Back to cover")}</button></div>
        </section>
      )}
      {stage === "question" && draft && question && (
        <section aria-labelledby="sins-question">
          <form className={styles.question} onSubmit={event => {
            event.preventDefault();
            if (draft.answers[question.id] === undefined) return;
            if (draft.index < questions.length - 1) move(draft.index + 1);
            else review();
          }}>
            <div className={`${styles.ticket} ${studio.meta}`}>
              <span>02 / {text("题目", "Question")} {draft.index + 1} / {questions.length}</span>
              <span>{text("已答", "Answered")} {answered} / {questions.length}</span>
            </div>
            <progress className={styles.progress} aria-label={text("答题进度", "Test progress")} value={answered} max={questions.length} />
            <fieldset key={question.id} aria-labelledby="sins-question">
              <legend><h2 id="sins-question" data-quiz-focus tabIndex={-1} className={`${studio.heading} ${styles.questionTitle}`}>{copy.question(question)}</h2></legend>
              <div className={styles.options}>
                {copy.options.map(([value, label]) => (
                  <label key={value} className={draft.answers[question.id] === value ? studio.button : quiet}>
                    <input type="radio" name="sins-answer" value={value} checked={draft.answers[question.id] === value} onChange={() => select(value)} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className={styles.actions}>
              <button className={quiet} type="button" disabled={draft.index === 0} onClick={() => move(draft.index - 1)}>{text("上一题", "Previous question")}</button>
              <button className={studio.button} type="submit" disabled={draft.answers[question.id] === undefined || (draft.index === questions.length - 1 && answered !== questions.length)}>
                {draft.index === questions.length - 1 ? text("检查答卷", "Review answers") : text("下一题", "Next question")}
              </button>
              {answered === questions.length && draft.index < questions.length - 1 && <button className={quiet} type="button" onClick={review}>{text("检查答卷", "Review answers")}</button>}
              <button className={studio.link} type="button" onClick={() => go("cover")}>{text("返回封面", "Back to cover")}</button>
            </div>
          </form>
        </section>
      )}
      {stage === "confirm" && draft && (
        <section className={styles.reading} aria-labelledby="sins-review">
          <p className={studio.meta}>03 / ANSWER SHEET</p>
          <h2 id="sins-review" data-quiz-focus tabIndex={-1} className={studio.heading}>{text(`已完成 ${answered} 道题`, `${answered} questions answered`)}</h2>
          <p>{text("生成前仍可回看并修改任意答案。报告只根据最后提交的这份答卷计算。", "You can still go back and change any answer. The report uses only the answers you submit.")}</p>
          {roundError && <p role="alert">{text("无法生成报告：有答案无法计分。请返回检查，或重新开始测试。", "The report couldn't be created because an answer couldn't be scored. Check your answers or start over.")}</p>}
          <div className={styles.actions}>
            <button className={studio.button} type="button" onClick={complete} disabled={answered !== questions.length}>{text("确认生成结果", "Generate my report")}</button>
            <button className={quiet} type="button" onClick={() => {
              updateDraft({ ...draft, index: 0, reviewing: false });
              go("question");
            }}>{text("返回检查答案", "Go back to review")}</button>
            <button className={studio.link} type="button" onClick={() => go("cover")}>{text("返回封面", "Back to cover")}</button>
          </div>
        </section>
      )}
      {stage === "generating" && <div className={styles.stamp} role="status"><PrintNotice title={text("正在印制这份答卷", "Printing your report")}>{text("正在整理十四维分数和七组配对。", "Preparing fourteen scores and seven paired readings.")}</PrintNotice></div>}
      {stage === "report" && last && (
        <QuizReport result={last} onRestart={() => go("instructions")} onCover={() => go("cover")} onClear={() => setClearing(true)} />
      )}
      {stage === "legacy-report" && legacy?.scores && <LegacyQuizReport scores={legacy.scores} onCover={() => go("cover")} />}
      {clearing && (
        <section className={styles.reading} tabIndex={-1} aria-labelledby="sins-clear" ref={clearPanel}>
          <h2 id="sins-clear" className={`${studio.heading} ${styles.questionTitle}`}>{text("清除这台设备上的答卷与报告？", "Clear the answers and reports on this device?")}</h2>
          <p>{text("清除后不能恢复，只会移除本作品 V1 和 V2 的本地记录。", "This permanently removes only the local V1 and V2 records for this test.")}</p>
          <div className={styles.actions}>
            <button className={studio.button} type="button" onClick={clear}>{text("确认清除", "Clear records")}</button>
            <button className={quiet} type="button" onClick={() => {
              setClearing(false);
              flow.current?.querySelector<HTMLElement>("[data-quiz-focus]")?.focus();
            }}>{text("取消", "Cancel")}</button>
          </div>
        </section>
      )}
    </div>
  );
}
