"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useEdition } from "@/components/edition";
import { case001 } from "@/experiments/logic-grid/case-001";
import studio from "../../studio/studio.module.css";
import type { Translate } from "./board";
import { Tutorial } from "./tutorial";
import { CaseMeta, Workspace } from "./workspace";
import styles from "./logic-grid.module.css";

export function LogicGrid() {
  const locale = useEdition();
  const t: Translate = copy => copy[locale === "en" ? 1 : 0];
  const [screen, setScreen] = useState<"card" | "tutorial" | "case">("card");
  const [started, setStarted] = useState(false);
  const [solved, setSolved] = useState(false);
  const start = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (screen === "card" && started) start.current?.focus(); }, [screen, started]);

  return <div className={styles.logic}>
    {screen === "card" && <section className={styles.cover} aria-labelledby="logic-brief">
      <div className={styles.plate} aria-hidden="true">
        <Image src="/images/margin-v3/logic-grid.svg" width={720} height={496} alt="" />
      </div>
      <div className={styles.brief}>
        <div className={styles.briefTop}><CaseMeta t={t} showCaseNumber={false} />
          <span className={styles.badge} data-solved={solved || undefined}>
            {solved ? t(["已完成", "Solved"]) : t(["未开始", "Not started"])}
          </span>
        </div>
        <h2 id="logic-brief">{t(case001.title)}</h2>
        <p className={styles.story}>{t(case001.story)}</p>
        <ul className={styles.counts}>
          {case001.categories.map(category => <li key={category.id}>
            <b>{String(category.entities.length).padStart(2, "0")}</b>{t(category.label)}
          </li>)}
        </ul>
        <div className={styles.actions}>
          <button type="button" ref={start} className={studio.button} onClick={() => setScreen(started ? "case" : "tutorial")}>
            {solved ? t(["查看结果", "View results"]) : t(["开始推理", "Start deducing"])} <span aria-hidden="true">→</span>
          </button>
          <span className={styles.kicker}>{t([`约 ${case001.minutes} 分钟`, `About ${case001.minutes} min`])}</span>
        </div>
        <p className={styles.notice}>{t([
          "Lab 原型暂不保存。刷新、离开页面或切换刊物会清除本局。",
          "This Lab prototype doesn’t save. Refreshing, leaving the page or switching editions clears this session."
        ])}</p>
      </div>
    </section>}
    {screen === "tutorial" && <Tutorial t={t} onEnter={() => {
      setStarted(true);
      setScreen("case");
    }} />}
    {started && <div hidden={screen !== "case"}><Workspace t={t} active={screen === "case"}
      onComplete={() => setSolved(true)} onRestart={() => setSolved(false)} onExit={() => setScreen("card")} /></div>}
  </div>;
}
