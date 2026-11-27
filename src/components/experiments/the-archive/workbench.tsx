"use client";

import Image from "next/image";
import { ArrowRight, Bookmark, FileText, LockKeyhole, MapPin, Radio, Star } from "lucide-react";
import {
  bonusRelation, caseFile, categories, dossiers, formats, interviews, keyRelations, people, rooms,
  type Category, type Copy, type Dossier, type Person, type Room
} from "@/experiments/the-archive/case-001";
import {
  canAsk, canRead, dossierById, interviewComplete, noteLimit,
  type Investigation, type InvestigationAction
} from "@/experiments/the-archive/investigation";
import studio from "../../studio/studio.module.css";
import styles from "./archive.module.css";

export type Translate = (copy: Copy) => string;
export type Dispatch = (action: InvestigationAction, message?: string) => boolean;
export const ticket = `${studio.button} ${studio.quiet} ${styles.ticket}`;

export function Cover({ brief, resume, t, onNext }: {
  brief: boolean; resume: boolean; t: Translate; onNext: () => void;
}) {
  return (
    <section className={styles.cover} aria-labelledby="archive-case-title">
      <div className={styles.coverCopy}>
        <h2 id="archive-case-title">{t(caseFile.title)}</h2>
        <p className={styles.kicker}>{brief && `${caseFile.id} · `}{t(caseFile.venue)} · {caseFile.duration}</p>
        {brief ? <>
          {caseFile.background.map(copy => <p key={copy[0]}>{t(copy)}</p>)}
          <ul className={styles.credits}>
            {Object.values(people).map(person => <li key={person.name[0]}><strong>{t(person.name)}</strong> · {t(person.role)}</li>)}
          </ul>
        </> : <p>{t(caseFile.teaser)}</p>}
        <button type="button" className={studio.button} onClick={onNext}>
          {brief ? t(["进入调查工作台", "Enter the investigation"]) : resume
            ? t(["继续调查", "Resume investigation"]) : t(["拆阅案件简报", "Open the case brief"])}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
      {brief ? <figure className={styles.coverPlate}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/images/the-archive/${caseFile.cover.image}.svg`} width="560" height="400" alt="" />
        <figcaption><Radio size={15} aria-hidden="true" /> {t(caseFile.venue)} <span>{caseFile.cover.figure}</span></figcaption>
      </figure> : <div className={styles.coverPlate} aria-hidden="true">
        <Image src="/images/margin-v3/the-archive.svg" width={720} height={520} alt="" />
      </div>}
    </section>
  );
}

export function Locations({ state, t, visit, open, interview }: {
  state: Investigation; t: Translate; visit: (room: Room) => void; open: (id: string) => void; interview: (person: Person) => void;
}) {
  const current = rooms[state.room];
  return <div className={styles.desk}>
    <nav className={styles.rail} aria-label={t(["调查地点", "Investigation locations"])}>
      <p className={styles.kicker}><MapPin size={15} aria-hidden="true" /> {t(caseFile.venue)} · {t(["平面索引", "Floor index"])}</p>
      {(Object.keys(rooms) as Room[]).map((room, i) => <button key={room} type="button" className={styles.indexButton}
        aria-current={state.room === room ? "location" : undefined} onClick={() => visit(room)}>
        <span className={styles.kicker}>0{i + 1}</span><strong>{t(rooms[room].name)}</strong>
        {state.visited.includes(room) && <span aria-label={t(["已到访", "Visited"])}>✓</span>}
      </button>)}
    </nav>
    <div className={styles.panel}>
      <p className={styles.kicker}>{t(["现场调查", "FIELD INVESTIGATION"])}</p>
      <h3>{t(current.name)}</h3><p>{t(current.scene)}</p>
      <ul className={styles.entries}>
        {dossiers.filter(dossier => dossier.room === state.room).map(dossier => {
          if (dossier.interview && !state.discovered.includes(dossier.id)) return null;
          const visible = canRead(state, dossier.id);
          return <li key={dossier.id}>
            {visible ? <button type="button" className={styles.indexButton} onClick={() => open(dossier.id)}>
              <FileText size={18} aria-hidden="true" /><span><strong>{t(dossier.object)}</strong><small>{dossier.id} · {t(formats[dossier.format])}
                {state.discovered.includes(dossier.id) ? t([" · 已发现", " · Found"]) : ""}</small></span><ArrowRight size={17} aria-hidden="true" />
            </button> : <div className={styles.sealed}><LockKeyhole size={16} aria-hidden="true" /><span>{t(["密封对象", "Sealed item"])}<small>{t(["先核对相关记录。", "Cross-check related records first."])}</small></span></div>}
          </li>;
        })}
        {state.room === caseFile.interviewRoom && (Object.keys(people) as Person[]).map(person => <li key={person}>
          <button type="button" className={styles.indexButton} onClick={() => interview(person)}>
            <span className={styles.kicker}>REC</span><span><strong>{t(people[person].name)}</strong><small>{t(people[person].role)}</small></span><ArrowRight size={17} aria-hidden="true" />
          </button>
        </li>)}
      </ul>
    </div>
  </div>;
}

export function Reader({ dossier, state, t, dispatch, open, back }: {
  dossier: Dossier; state: Investigation; t: Translate; dispatch: Dispatch; open: (id: string) => void; back: () => void;
}) {
  const id = dossier.id;
  const saved = state.saved.includes(id);
  const important = state.important.includes(id);
  const closed = !!state.submission;
  const connected = [...new Set([...keyRelations, bonusRelation].flatMap(({ a, b }) => a === id ? [b] : b === id ? [a] : []))]
    .filter(other => closed || state.discovered.includes(other));
  const roomRecords = dossiers.filter(other => other.room === dossier.room && (other.id === id || state.discovered.includes(other.id)));
  return <div className={styles.readerDesk}>
    <aside className={styles.rail} aria-label={t(["本地点档案", "Records from this location"])}>
      <p className={styles.kicker}>{t(rooms[dossier.room].name)} · {t(["档案索引", "Record index"])}</p>
      {roomRecords.map(other => other.id === id
        ? <p key={id} className={styles.readerCurrent} aria-current="true">{id} · {t(other.title)}</p>
        : <button key={other.id} type="button" className={styles.indexButton} onClick={() => open(other.id)}>
          <span>{other.id} · {t(other.title)}</span>
        </button>)}
    </aside>
    <article className={`${styles.panel} ${styles.reader}`} aria-labelledby="dossier-title">
    <button type="button" className={ticket} onClick={back}>{t(["返回上一面板", "Back to previous panel"])}</button>
    <header>
      <p className={styles.kicker}>{id} · {t(formats[dossier.format])} · {t(rooms[dossier.room].name)}</p>
      <h3 id="dossier-title">{t(dossier.title)}</h3>
      <p className={styles.kicker}>{dossier.time} / {t(dossier.source)}</p>
    </header>
    {dossier.image && <figure className={styles.exhibit}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/images/the-archive/${dossier.image}.svg`} width="640" height="250" alt="" />
      <figcaption>{t(["档案图版重绘 · 文字记录如下", "Reconstructed plate · text record below"])} / {id}</figcaption>
    </figure>}
    <div className={dossier.format === "object" ? styles.slip : styles.recordText}>
      {dossier.text.map(copy => <p key={copy[0]}>{t(copy)}</p>)}
    </div>
    <dl className={styles.metadata}>
      <div><dt>{t(["关联人物", "People"])}</dt><dd>{dossier.people.map(person => t(people[person].name)).join(" / ") || "—"}</dd></div>
      <div><dt>{t(["线索标签", "Tags"])}</dt><dd>{[dossier.category, ...dossier.tags].map(category => t(categories[category])).join(" / ")}</dd></div>
      <div><dt>{t(["来源局限", "Source limits"])}</dt><dd>{t(dossier.caveat)}</dd></div>
    </dl>
    {!closed && <>
      <div className={styles.actions}>
        <button type="button" className={studio.button} aria-pressed={saved}
          onClick={() => dispatch({ kind: "save", id }, saved ? t(["已取消收藏。同步移除板上卡片和相关关联。", "Removed from evidence, including any board card and links."]) : t(["已收藏档案。", "Record collected."]))}>
          <Bookmark size={16} aria-hidden="true" />{saved ? t(["取消收藏", "Remove from evidence"]) : t(["收藏档案", "Collect record"])}
        </button>
        <button type="button" className={ticket} aria-pressed={important} onClick={() => dispatch({ kind: "important", id })}>
          <Star size={16} aria-hidden="true" />{important ? t(["取消重要标记", "Unmark important"]) : t(["标为重要", "Mark important"])}
        </button>
      </div>
      <label className={styles.label}>{t(["我的分类", "My category"])}
        <select className={studio.field} value={state.categories[id] ?? dossier.category}
          onChange={event => dispatch({ kind: "category", id, value: event.currentTarget.value as Category })}>
          {Object.entries(categories).map(([key, copy]) => <option key={key} value={key}>{t(copy)}</option>)}
        </select>
      </label>
      <label className={styles.label}>{t(["个人笔记", "Personal notes"])}
        <textarea className={studio.field} maxLength={noteLimit} rows={3} value={state.notes[id] ?? ""}
          onChange={event => dispatch({ kind: "note", id, value: event.currentTarget.value })} />
      </label>
    </>}
    {closed && state.notes[id] && <p className={styles.slip}>{t(["个人笔记：", "Personal notes: "])}{state.notes[id]}</p>}
    {!!connected.length && <div className={styles.actions}>
      <span className={styles.kicker}>{t(["可对照档案", "Cross-references"])}</span>
      {connected.map(other => <button key={other} type="button" className={ticket} onClick={() => open(other)}>{other} · {t(dossierById.get(other)!.title)}</button>)}
    </div>}
    </article>
  </div>;
}

export function Interviews({ state, person, t, choose, dispatch, open }: {
  state: Investigation; person: Person; t: Translate; choose: (person: Person) => void; dispatch: Dispatch; open: (id: string) => void;
}) {
  return <div className={styles.desk}>
    <nav className={styles.rail} aria-label={t(["访谈对象", "Interview subjects"])}>
      <p className={styles.kicker}>REC / {t(rooms[caseFile.interviewRoom].name)}</p>
      {(Object.keys(people) as Person[]).map(id => <button key={id} type="button" className={styles.indexButton}
        onClick={() => choose(id)} aria-current={id === person ? "true" : undefined}>
        <span><strong>{t(people[id].name)}</strong><small>{t(people[id].role)}</small></span>
        {interviewComplete(state, id) && <span aria-label={t(["访谈已完成", "Interview complete"])}>✓</span>}
      </button>)}
    </nav>
    <div className={styles.panel}>
      <p className={styles.kicker}>{t(people[person].role)} · {interviewComplete(state, person) ? t(["访谈已完成", "Interview complete"]) : t(["访谈进行中", "Interview ongoing"])}</p>
      <h3>{t(people[person].name)}</h3>
      <ol className={styles.entries}>
        {interviews[person].map(question => {
          const mode = state.conversations[question.id];
          const canExhibit = !!question.exhibit && canAsk(state, question, "shown");
          return <li key={question.id} className={styles.question}>
            {!canAsk(state, question, "asked") ? <div className={styles.sealed}><LockKeyhole size={16} aria-hidden="true" />{t(["一条追问尚未解锁。", "A follow-up is still sealed."])}</div>
              : question.exhibit ? <div className={styles.actions}>
                <button type="button" className={ticket} onClick={() => dispatch({ kind: "ask", id: question.id, mode: "asked" })}>{t(["继续追问", "Press for details"])}</button>
                {canExhibit && <button type="button" className={studio.button} onClick={() => dispatch({ kind: "ask", id: question.id, mode: "shown" })}>{t(question.prompt)} · {question.exhibit}</button>}
                {!canExhibit && <small>{t(["先查找可出示的记录。", "Find a record to challenge this account."])}</small>}
              </div> : <button type="button" className={ticket} onClick={() => dispatch({ kind: "ask", id: question.id, mode: "asked" })}>{t(question.prompt)}</button>}
            {mode && <blockquote className={styles.quote}><p>{t(mode === "shown" && question.alternate ? question.alternate : question.answer)}</p></blockquote>}
            {mode && question.reveals && <button type="button" className={ticket} onClick={() => open(question.reveals!)}>{question.reveals} · {t(["阅读访谈档案", "Read the interview record"])}</button>}
          </li>;
        })}
      </ol>
    </div>
  </div>;
}
