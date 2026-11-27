"use client";

import { useEffect, useState } from "react";
import { caseFile, type Copy } from "@/experiments/the-archive/case-001";
import { newInvestigation, type Investigation } from "@/experiments/the-archive/investigation";
import { maxSaveSize, parseArchive, serializeArchive, storageKey, type LoadResult } from "@/experiments/the-archive/storage";
import studio from "../../studio/studio.module.css";
import { ticket, type Translate } from "./workbench";
import styles from "./archive.module.css";

type SaveIssue = Extract<LoadResult, { ok: false }>["reason"] | "read" | "write" | "clear";
const messages: Record<SaveIssue, Copy> = {
  read: ["无法读取浏览器存档；仍可调查，并手动导出 JSON。", "Browser storage could not be read. You can still investigate and export JSON."],
  write: ["无法写入浏览器存档，刷新可能丢失进度。请导出 JSON。", "Could not save to this browser. Refreshing may lose progress; export JSON to keep it."],
  clear: ["无法清除浏览器内的存档。刷新后可能恢复旧进度。", "Could not clear browser storage. The previous progress may return on refresh."],
  format: ["存档内容无效，未载入。", "The save is invalid and was not loaded."],
  version: ["此存档版本不受支持，未载入。", "This save version is unsupported and was not loaded."],
  case: ["存档不属于此案件，未载入。", "This save belongs to a different case and was not loaded."]
};

export function useArchiveSave() {
  const [state, setState] = useState(newInvestigation);
  const [ready, setReady] = useState(false);
  const [issue, setIssue] = useState<SaveIssue | null>(null);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw !== null) {
        const loaded = parseArchive(raw);
        if (loaded.ok) setState(loaded.progress);
        else setIssue(loaded.reason);
      }
    } catch {
      setIssue("read");
    } finally {
      setReady(true);
    }
  }, []);
  const save = (next: Investigation) => {
    setState(next);
    try {
      window.localStorage.setItem(storageKey, serializeArchive(next));
      setIssue(null);
    } catch {
      setIssue("write");
    }
  };
  const clear = () => {
    setState(newInvestigation());
    try {
      window.localStorage.removeItem(storageKey);
      setIssue(null);
    } catch {
      setIssue("clear");
    }
  };
  return { state, ready, issue, save, clear };
}

export function SaveTools({ state, t, issue, apply, clear }: {
  state: Investigation; t: Translate; issue: SaveIssue | null; apply: (progress: Investigation) => void; clear: () => void;
}) {
  const [message, setMessage] = useState<Copy | null>(null);
  const [pending, setPending] = useState<Investigation | "clear" | null>(null);
  const [busy, setBusy] = useState(false);
  const download = () => {
    const url = URL.createObjectURL(new Blob([serializeArchive(state)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `margin-archive-${caseFile.id.toLowerCase()}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage(["已准备 JSON 下载。", "JSON download prepared."]);
  };
  const importFile = async (file: File) => {
    setMessage(null);
    setPending(null);
    if (file.size > maxSaveSize) {
      setMessage(["文件超出存档大小上限。", "The file exceeds the save size limit."]);
      return;
    }
    setBusy(true);
    try {
      const loaded = parseArchive(await file.text());
      if (loaded.ok) setPending(loaded.progress);
      else setMessage(messages[loaded.reason]);
    } catch {
      setMessage(["无法读取该文件。", "The file could not be read."]);
    } finally {
      setBusy(false);
    }
  };
  return <>
    <details className={styles.saveTools} onToggle={event => {
      if (!event.currentTarget.open) setPending(null);
    }}>
      <summary>{t(["存档管理", "Save management"])}</summary>
      <div className={styles.saveBody}>
        <p>{t(["进度只保存在当前浏览器。JSON 可用于备份或手动转移，包含个人笔记及已提交答案。", "Progress stays in this browser. JSON can be backed up or moved manually and includes notes and submitted answers."])}</p>
        <div className={styles.actions}>
          <button type="button" className={ticket} onClick={download}>{t(["导出 JSON", "Export JSON"])}</button>
          <button type="button" className={ticket} disabled={busy} onClick={() => { setPending("clear"); setMessage(null); }}>
            {t(["清除进度", "Clear progress"])}
          </button>
        </div>
        <label className={styles.label}>{t(["导入 JSON", "Import JSON"])}
          <input className={studio.field} type="file" accept=".json,application/json" disabled={busy} onChange={event => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void importFile(file);
          }} />
        </label>
        {busy && <p role="status">{t(["正在检查存档…", "Checking save…"])}</p>}
        {pending && <div className={styles.slip}>
          <p>{pending === "clear" ? t(["清除此案件的本地进度？其他作品不会受影响。", "Clear local progress for this case? Other works will not be affected."])
            : t(["用导入的进度替换当前案件存档？", "Replace current case progress with the imported save?"])}</p>
          <div className={styles.actions}>
            <button type="button" className={studio.button} onClick={() => {
              if (pending === "clear") {
                clear();
                setMessage(["已清空当前调查。", "Current investigation cleared."]);
              } else {
                apply(pending);
                setMessage(["已载入导入的调查。", "Imported investigation loaded."]);
              }
              setPending(null);
            }}>{pending === "clear" ? t(["确认清除", "Confirm clear"]) : t(["确认导入", "Confirm import"])}</button>
            <button type="button" className={ticket} onClick={() => setPending(null)}>{t(["取消", "Cancel"])}</button>
          </div>
        </div>}
        {message && <p role="status">{t(message)}</p>}
      </div>
    </details>
    {issue && <p className={styles.slip} role="alert">{t(messages[issue])}</p>}
  </>;
}
