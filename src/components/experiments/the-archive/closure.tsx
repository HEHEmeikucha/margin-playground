"use client";

import { useState } from "react";
import { answerOptions, caseFile, relationTypes, type Copy } from "@/experiments/the-archive/case-001";
import { answerKeys, canSubmit, dossierById, pairKey, reportFor, type AnswerKey, type Investigation,
  type Submission } from "@/experiments/the-archive/investigation";
import studio from "../../studio/studio.module.css";
import styles from "./archive.module.css";
import { ticket, type Translate } from "./workbench";

const questions: Record<AnswerKey, Copy> = {
  suspect: ["谁移动了录音带？", "Who moved the tape?"],
  location: ["录音带现在在哪里？", "Where is the tape now?"],
  motive: ["为什么录音带会被移动？", "Why was the tape moved?"]
};
const ratings: Copy[] = [
  ["档案重建者", "Archive Reconstructor"], ["优秀调查员", "Distinguished Investigator"],
  ["线索追踪者", "Clue Tracer"], ["调查仍有缺口", "Investigation Incomplete"]
];

export function Closure({ state, t, draft, change, submit, board }: {
  state: Investigation; t: Translate; draft: Submission; change: (draft: Submission) => void;
  submit: (submission: Submission) => void; board: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const { answers } = draft;
  const evidence = draft.evidence.filter(id => state.saved.includes(id));
  const submission = { answers, evidence };
  const valid = canSubmit(state, submission);
  return <section className={styles.panel} aria-labelledby="closure-title">
    <p className={styles.kicker}>{caseFile.id} / {t(["结案申请", "CLOSURE REQUEST"])}</p>
    <h3 id="closure-title">{t(["提交案件推理", "Submit your reconstruction"])}</h3>
    <p>{t(["回答三问，引用至少两份已收藏的档案。可以提交不确定或不完整的推理；结案后才会公布完整经过。", "Answer three questions and cite at least two collected records. An uncertain or incomplete reconstruction is valid; the full account is revealed only after you file."])}</p>
    <form onSubmit={event => {
      event.preventDefault();
      if (!valid) return;
      if (confirm) submit(submission);
      else setConfirm(true);
    }}>
      {answerKeys.map(key => <label className={styles.label} key={key}>{t(questions[key])}
        <select className={studio.field} value={answers[key]} required
          onChange={event => { setConfirm(false); change({ evidence, answers: { ...answers, [key]: event.currentTarget.value } }); }}>
          <option value="">{t(["选择答案", "Choose an answer"])}</option>
          {Object.entries(answerOptions[key]).map(([id, copy]) => <option key={id} value={id}>{t(copy)}</option>)}
        </select>
      </label>)}
      <fieldset className={styles.citations}>
        <legend>{t(["支持证据", "Supporting evidence"])} ({evidence.length}/2+)</legend>
        {state.saved.length ? state.saved.map(id => <label className={styles.check} key={id}>
          <input type="checkbox" checked={evidence.includes(id)} onChange={event => {
            setConfirm(false);
            const checked = event.currentTarget.checked;
            change({ answers, evidence: checked ? [...evidence, id] : evidence.filter(pick => pick !== id) });
          }} />{id} · {t(dossierById.get(id)!.title)}
        </label>) : <p>{t(["尚未收藏档案，请先到现场调查。", "No collected records yet. Investigate a location first."])}</p>}
      </fieldset>
      <p className={styles.kicker}>{valid ? t(["已满足提交条件", "READY TO FILE"]) : t(["还需三项答案和至少两份不同档案", "THREE ANSWERS AND TWO DISTINCT RECORDS REQUIRED"])}</p>
      {confirm && <p className={styles.slip} role="status">{t(["确认后，此次调查将封存，并揭晓完整经过。", "Confirming seals this investigation and reveals the full account."])}</p>}
      <div className={styles.actions}>
        <button type="submit" className={studio.button} disabled={!valid}>
          {confirm ? t(["确认结案并揭晓", "Confirm and reveal"]) : t(["提交结案", "File case"])}
        </button>
        {confirm ? <button type="button" className={ticket} onClick={() => setConfirm(false)}>{t(["继续检查", "Keep reviewing"])}</button>
          : <button type="button" className={ticket} onClick={board}>{t(["查看证据板", "Review evidence board"])}</button>}
      </div>
    </form>
  </section>;
}

export function Report({ state, submission, t, open, restart }: {
  state: Investigation; submission: Submission; t: Translate; open: (id: string) => void; restart: () => void;
}) {
  const report = reportFor(state, submission);
  const ref = (id: string) => <button type="button" key={id} className={ticket} onClick={() => open(id)}>{id} · {t(dossierById.get(id)!.title)}</button>;
  return <article className={styles.panel} aria-labelledby="report-title">
    <div className={styles.reportHead}>
      <div>
        <p className={styles.kicker}>{caseFile.id} / {t(["已封存 · 调查报告", "SEALED · INVESTIGATION REPORT"])}</p>
        <h3 id="report-title">{t(ratings[report.level])}</h3>
      </div>
      <p className={styles.stamp} aria-label={`${report.score} / 100`}>{report.score}<small> / 100</small></p>
    </div>
    <ul className={styles.breakdown}>
      <li>{t(["核心答案", "Answers"])} <strong>{report.points.answers}/75</strong></li>
      <li>{t(["关键关联", "Key links"])} <strong>{report.points.relations}/20</strong></li>
      <li>{t(["核心档案", "Core records"])} <strong>{report.points.core}/5</strong></li>
    </ul>
    <p>{t(["分数仅表示本案重建的完整度，不评价个人能力。", "The score measures the completeness of this reconstruction, not your ability."])}</p>
    <section className={styles.question}>
      <h4>{t(["真实经过", "What happened"])}</h4>
      <p>{t(caseFile.resolution)}</p><p className={styles.slip}>{t(caseFile.epilogue)}</p>
    </section>
    <section className={styles.question}>
      <h4>{t(["答案对照", "Your answers, compared"])}</h4>
      <ul className={styles.entries}>{answerKeys.map(key => {
        const options: Record<string, Copy> = answerOptions[key];
        return <li key={key} className={styles.linkRecord}>
          <strong>{t(questions[key])} · {report.matches.includes(key) ? t(["吻合", "Match"]) : t(["不吻合", "Mismatch"])}</strong>
          <p>{t(["你的判断：", "Your answer: "])}{t(options[submission.answers[key]])}</p>
          <p>{t(["档案还原：", "Reconstruction: "])}{t(options[caseFile.truth[key]])}</p>
          <p>{t(caseFile.proof[key].text)}</p>
          <div className={styles.actions}>{caseFile.proof[key].refs.map(ref)}</div>
        </li>;
      })}</ul>
      <p className={styles.kicker}>{t(["你提交的支持证据", "Your cited evidence"])}</p>
      <div className={styles.actions}>{submission.evidence.map(ref)}</div>
    </section>
    <section className={styles.question}>
      <h4>{t(["事件时间线", "Timeline of events"])}</h4>
      <ol className={styles.timeline}>{caseFile.timeline.map(entry => <li key={entry.time}>
        <span className={styles.kicker}>{entry.time}</span><div><p>{t(entry.text)}</p><div className={styles.actions}>{entry.refs.map(ref)}</div></div>
      </li>)}</ol>
    </section>
    <section className={styles.question}>
      <h4>{t(["调查遗漏", "Gaps in the record"])}</h4>
      <p><strong>{t(["未发现的核心档案", "Missing core records"])} · {report.missingCore.length}</strong></p>
      {report.missingCore.length ? <div className={styles.actions}>{report.missingCore.map(ref)}</div> : <p>{t(["核心档案全部找到。", "All core records found."])}</p>}
      <p><strong>{t(["未建立的关键关联", "Missing key links"])} · {report.unmatched.length}</strong></p>
      {report.unmatched.length ? <ul className={styles.entries}>{report.unmatched.map(relation => <li key={pairKey(relation)}>
        <div className={styles.actions}>{ref(relation.a)}{ref(relation.b)}</div>
        <p>{t(relationTypes[relation.type])} · {t(relation.explanation)}</p>
      </li>)}</ul> : <p>{t(["四条关键关联全部建立。", "All four key links reconstructed."])}</p>}
    </section>
    <button type="button" className={studio.button} onClick={restart}>{t(["重新调查", "Investigate again"])}</button>
  </article>;
}
