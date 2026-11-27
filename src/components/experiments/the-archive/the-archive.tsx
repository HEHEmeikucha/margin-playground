"use client";

import { useRef, useState } from "react";
import { useEdition } from "../../edition";
import { caseFile, dossiers, people, rooms, type Person, type Room } from "@/experiments/the-archive/case-001";
import {
  dossierById, hintFor, investigate, interviewComplete,
  type InvestigationAction, type Submission
} from "@/experiments/the-archive/investigation";
import { Cover, Interviews, Locations, Reader, ticket, type Translate } from "./workbench";
import { EvidenceBoard } from "./evidence-board";
import { Closure, Report } from "./closure";
import { SaveTools, useArchiveSave } from "./archive-saves";
import styles from "./archive.module.css";

type Panel = "locations" | "interviews" | "board" | "closure";
const subjects = Object.keys(people) as Person[];

export function TheArchive() {
  const en = useEdition() === "en";
  const t: Translate = copy => copy[en ? 1 : 0];
  const { state, ready, issue, save, clear } = useArchiveSave();
  const [screen, setScreen] = useState<"cover" | "brief" | "desk">("cover");
  const [panel, setPanel] = useState<Panel>("locations");
  const [files, setFiles] = useState<string[]>([]);
  const [person, setPerson] = useState<Person>(subjects[0]);
  const [feedback, setFeedback] = useState("");
  const [hint, setHint] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [draft, setDraft] = useState<Submission>({ answers: { suspect: "", location: "", motive: "" }, evidence: [] });
  const main = useRef<HTMLDivElement>(null);
  const focus = () => main.current?.focus();
  const dispatch = (action: InvestigationAction, message = "") => {
    const next = investigate(state, action);
    if (!next) {
      setFeedback(t(["这一步暂不可用，请核对调查条件。", "This step is unavailable. Check the investigation requirements."]));
      return false;
    }
    save(next);
    setFeedback(message);
    return true;
  };
  const switchPanel = (next: Panel) => {
    setPanel(next);
    setFiles([]);
    setFeedback("");
    setHint(false);
    focus();
  };
  const visit = (room: Room) => {
    if (dispatch({ kind: "visit", room })) switchPanel("locations");
  };
  const open = (id: string) => {
    if (state.submission ? dossierById.has(id) : dispatch({ kind: "read", id })) {
      setFiles(files => [...files, id]);
      focus();
    }
  };
  const submit = (submission: Submission) => {
    if (dispatch({ kind: "submit", submission })) {
      setHint(false);
      focus();
    }
  };
  const resetView = () => {
    setScreen("cover");
    setDraft({ answers: { suspect: "", location: "", motive: "" }, evidence: [] });
    setConfirmRestart(false);
    switchPanel("locations");
  };
  const interview = (id: Person) => {
    if (state.visited.includes(caseFile.interviewRoom) || dispatch({ kind: "visit", room: caseFile.interviewRoom })) {
      setPerson(id);
      switchPanel("interviews");
    }
  };
  const active = dossierById.get(files.at(-1) ?? "");
  const count = state.discovered.length;
  return <div className={styles.section} tabIndex={-1} ref={main} role="region" aria-label={t(["案件调查", "Case investigation"])}>
    {!ready ? <p role="status">{t(["正在读取案件存档…", "Loading local case progress…"])}</p> : screen !== "desk" ? <Cover brief={screen === "brief"} resume={state.started} t={t} onNext={() => {
      if (screen === "cover" && !state.started) setScreen("brief");
      else if (state.started || dispatch({ kind: "start" })) setScreen("desk");
      focus();
    }} /> : <>
      <div className={styles.casebar}>
        <span className={styles.kicker}>{caseFile.id} / {t(caseFile.title)}</span>
        <div className={styles.progress}>
          <progress value={count} max={dossiers.length} aria-label={t(["档案发现进度", "Record discovery progress"])} />
          <span>{t(["档案", "Records"])} {count}/{dossiers.length}</span>
          <span>{t(["地点", "Locations"])} {state.visited.length}/{Object.keys(rooms).length}</span>
          <span>{t(["访谈", "Interviews"])} {subjects.filter(id => interviewComplete(state, id)).length}/{subjects.length}</span>
        </div>
      </div>
      {!state.submission && <nav className={styles.tabs} aria-label={t(["调查工作台", "Investigation desk"])}>
        <button type="button" className={ticket} aria-current={panel === "locations" && !active ? "true" : undefined} onClick={() => switchPanel("locations")}>{t(["地点", "Locations"])}</button>
        <button type="button" className={ticket} aria-current={panel === "interviews" && !active ? "true" : undefined} onClick={() => interview(person)}>{t(["访谈", "Interviews"])}</button>
        <button type="button" className={ticket} aria-current={panel === "board" && !active ? "true" : undefined} onClick={() => switchPanel("board")}>{t(["证据板", "Evidence board"])}</button>
        <button type="button" className={ticket} aria-current={panel === "closure" && !active ? "true" : undefined} onClick={() => switchPanel("closure")}>{t(["结案", "Closure"])}</button>
        <button type="button" className={ticket} aria-expanded={hint} onClick={() => setHint(!hint)}>{t(["调查提示", "Investigation hint"])}</button>
      </nav>}
      {hint && <p className={styles.slip} role="status">{t(hintFor(state))} {t(["提示不扣分。", "Hints do not affect your score."])}</p>}
      <p role="status" className={styles.feedback}>{feedback}</p>
      {active ? <Reader dossier={active} state={state} t={t} dispatch={dispatch} open={open} back={() => {
        setFiles(files => files.slice(0, -1));
        setFeedback("");
        focus();
      }} /> : state.submission ? <Report state={state} submission={state.submission} t={t} open={open}
        restart={() => setConfirmRestart(true)} />
        : panel === "closure" ? <Closure state={state} t={t} draft={draft} change={setDraft} submit={submit} board={() => switchPanel("board")} />
        : panel === "board" ? <EvidenceBoard state={state} t={t} dispatch={dispatch} open={open} />
        : panel === "interviews" ? <Interviews state={state} person={person} t={t} dispatch={dispatch} choose={setPerson} open={open} />
        : <Locations state={state} t={t} visit={visit} open={open} interview={interview} />}
    </>}
    {confirmRestart && <div className={styles.slip}>
      <p role="status">{t(["重新调查会替换本案现有进度。可先导出存档保留记录。", "Investigating again replaces this case’s progress. Export a save first if you want to keep it."])}</p>
      <div className={styles.actions}>
        <button type="button" className={ticket} onClick={() => { clear(); resetView(); }}>{t(["确认重新调查", "Confirm new investigation"])}</button>
        <button type="button" className={ticket} onClick={() => setConfirmRestart(false)}>{t(["取消", "Cancel"])}</button>
      </div>
    </div>}
    {ready && <SaveTools state={state} t={t} issue={issue} apply={progress => { save(progress); resetView(); }} clear={() => { clear(); resetView(); }} />}
  </div>;
}
